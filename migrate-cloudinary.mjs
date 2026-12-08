import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CLOUD_NAME = 'oyklefhw';
const UPLOAD_PRESET = 'hr_jewellers_unsigned';
const KEY_PATH = 'c:\\Users\\kirad\\Downloads\\hr-jewellery-firebase-adminsdk-fbsvc-55cbb6541d.json';
const BACKUP_ROOT = path.join(__dirname, 'backup_images_series');
const MANIFEST_PATH = path.join(BACKUP_ROOT, 'manifest.json');
const MAP_PATH = path.join(BACKUP_ROOT, 'migration_map.json');
const FAILURES_PATH = path.join(BACKUP_ROOT, 'migration_failures.json');

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.mp4') return 'video/mp4';
  if (ext === '.webm') return 'video/webm';
  if (ext === '.mov') return 'video/quicktime';
  return 'application/octet-stream';
}

async function uploadToCloudinary(filePath, retries = 2) {
  const isVideo = /\.(mp4|webm|mov|mkv|avi|m4v)$/i.test(filePath);
  const resourceType = isVideo ? 'video' : 'image';
  const buf = fs.readFileSync(filePath);
  const mime = getMimeType(filePath);
  const filename = path.basename(filePath);

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const form = new FormData();
      form.append('file', new Blob([buf], { type: mime }), filename);
      form.append('upload_preset', UPLOAD_PRESET);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`,
        {
          method: 'POST',
          body: form,
          signal: AbortSignal.timeout(90000)
        }
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${errText.slice(0, 200)}`);
      }
      const data = await res.json();
      return data.secure_url || data.url;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
}

async function applyFirestoreMigration(urlMapObj) {
  const sa = JSON.parse(fs.readFileSync(KEY_PATH, 'utf8'));
  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(sa) });
  }
  const db = admin.firestore();

  const collections = ['products', 'categories', 'consultations'];
  let totalDocsUpdated = 0;
  let totalUrlsReplaced = 0;

  for (const colName of collections) {
    const snap = await db.collection(colName).get();
    let batch = db.batch();
    let batchCount = 0;

    for (const docSnap of snap.docs) {
      const data = docSnap.data();
      const updates = {};
      let docChanged = false;

      for (const [key, val] of Object.entries(data)) {
        if (typeof val === 'string' && urlMapObj[val]) {
          updates[key] = urlMapObj[val];
          docChanged = true;
          totalUrlsReplaced++;
        } else if (Array.isArray(val)) {
          let arrChanged = false;
          const nextArr = val.map((item) => {
            if (typeof item === 'string' && urlMapObj[item]) {
              arrChanged = true;
              totalUrlsReplaced++;
              return urlMapObj[item];
            }
            return item;
          });
          if (arrChanged) {
            updates[key] = nextArr;
            docChanged = true;
          }
        }
      }

      if (docChanged) {
        batch.update(docSnap.ref, updates);
        batchCount++;
        totalDocsUpdated++;
        if (batchCount >= 400) {
          await batch.commit();
          batch = db.batch();
          batchCount = 0;
        }
      }
    }

    if (batchCount > 0) {
      await batch.commit();
    }
    console.log(`Firestore collection "${colName}" checked.`);
  }

  console.log(`Firestore migration complete: ${totalDocsUpdated} docs updated, ${totalUrlsReplaced} URLs replaced.`);
}

async function run() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error(`Manifest not found at ${MANIFEST_PATH}`);
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const urlMapObj = fs.existsSync(MAP_PATH)
    ? JSON.parse(fs.readFileSync(MAP_PATH, 'utf8'))
    : {};

  console.log(`Manifest items: ${manifest.length}, Already migrated: ${Object.keys(urlMapObj).length}`);

  let completed = 0;
  let uploaded = 0;
  let skipped = 0;
  let failed = 0;
  const failures = [];
  const CONCURRENCY = 5;
  let cursor = 0;

  async function worker() {
    while (cursor < manifest.length) {
      const idx = cursor++;
      const item = manifest[idx];
      if (urlMapObj[item.url]) {
        skipped++;
        completed++;
        if (completed % 50 === 0 || completed === manifest.length) {
          console.log(`Progress: ${completed}/${manifest.length} (uploaded: ${uploaded}, cached: ${skipped}, failed: ${failed})`);
        }
        continue;
      }

      const filePath = path.join(BACKUP_ROOT, item.relPath);
      try {
        const newUrl = await uploadToCloudinary(filePath);
        urlMapObj[item.url] = newUrl;
        uploaded++;
      } catch (err) {
        failed++;
        failures.push({ url: item.url, relPath: item.relPath, error: err.message });
      } finally {
        completed++;
        if (completed % 25 === 0) {
          fs.writeFileSync(MAP_PATH, JSON.stringify(urlMapObj, null, 2), 'utf8');
        }
        if (completed % 50 === 0 || completed === manifest.length) {
          console.log(`Progress: ${completed}/${manifest.length} (uploaded: ${uploaded}, cached: ${skipped}, failed: ${failed})`);
        }
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  fs.writeFileSync(MAP_PATH, JSON.stringify(urlMapObj, null, 2), 'utf8');

  if (failures.length > 0) {
    fs.writeFileSync(FAILURES_PATH, JSON.stringify(failures, null, 2), 'utf8');
    console.log(`Upload pass finished with ${failures.length} failures. Skipping Firestore update until 0 failures.`);
    process.exit(1);
  } else if (fs.existsSync(FAILURES_PATH)) {
    fs.unlinkSync(FAILURES_PATH);
  }

  console.log('All 1,291 assets uploaded to oyklefhw! Applying Firestore URL updates...');
  await applyFirestoreMigration(urlMapObj);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
