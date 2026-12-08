import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const KEY_PATH = 'c:\\Users\\kirad\\Downloads\\hr-jewellery-firebase-adminsdk-fbsvc-55cbb6541d.json';
const BACKUP_ROOT = path.join(__dirname, 'backup_images_series');

function sanitize(str, fallback = 'item') {
  const cleaned = String(str || fallback)
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 60);
  return cleaned || fallback;
}

function getExt(url) {
  const m = url.match(/\.([a-zA-Z0-9]{2,5})(?:\?|$)/);
  return m ? `.${m[1].toLowerCase()}` : '.jpg';
}

async function downloadFile(url, destPath, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, buf);
      return buf.length;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise(r => setTimeout(r, 1500));
    }
  }
}

async function run() {
  if (!fs.existsSync(KEY_PATH)) {
    throw new Error(`Firebase service account key not found at ${KEY_PATH}`);
  }

  const sa = JSON.parse(fs.readFileSync(KEY_PATH, 'utf8'));
  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(sa) });
  }
  const db = admin.firestore();

  // Map: url -> { url, primaryDest, refs: Array<{ collection, docId, field, index? }> }
  const urlMap = new Map();

  function registerUrl(url, relPath, ref) {
    if (typeof url !== 'string' || !url.includes('res.cloudinary.com/dcraweoxj')) return;
    if (!urlMap.has(url)) {
      urlMap.set(url, { url, relPath, refs: [] });
    }
    urlMap.get(url).refs.push(ref);
  }

  // 1. Products (series-wise by category -> product folder)
  const prodSnap = await db.collection('products').get();
  let prodIdx = 0;
  for (const doc of prodSnap.docs) {
    prodIdx++;
    const d = doc.data();
    const cat = sanitize(d.category || 'uncategorized', 'uncategorized');
    const skuOrId = sanitize(d.sku || doc.id, doc.id);
    const name = sanitize(d.name || 'product', 'product');
    const folder = path.join('products', cat, `${String(prodIdx).padStart(4, '0')}_${skuOrId}_${name}`);

    if (d.img) {
      registerUrl(d.img, path.join(folder, `cover${getExt(d.img)}`), {
        collection: 'products',
        docId: doc.id,
        field: 'img',
        category: d.category || '',
        name: d.name || '',
        sku: d.sku || ''
      });
    }
    if (Array.isArray(d.subImages)) {
      d.subImages.forEach((subUrl, i) => {
        if (subUrl) {
          registerUrl(subUrl, path.join(folder, `sub_${i + 1}${getExt(subUrl)}`), {
            collection: 'products',
            docId: doc.id,
            field: 'subImages',
            index: i,
            category: d.category || '',
            name: d.name || '',
            sku: d.sku || ''
          });
        }
      });
    }
  }

  // 2. Categories
  const catSnap = await db.collection('categories').get();
  for (const doc of catSnap.docs) {
    const d = doc.data();
    const catName = sanitize(d.name || d.slug || doc.id, doc.id);
    for (const [key, val] of Object.entries(d)) {
      if (typeof val === 'string' && val.includes('res.cloudinary.com/dcraweoxj')) {
        registerUrl(val, path.join('categories', `${catName}_${key}${getExt(val)}`), {
          collection: 'categories',
          docId: doc.id,
          field: key,
          name: d.name || ''
        });
      }
    }
  }

  // 3. Consultations
  const consSnap = await db.collection('consultations').get();
  for (const doc of consSnap.docs) {
    const d = doc.data();
    for (const [key, val] of Object.entries(d)) {
      if (typeof val === 'string' && val.includes('res.cloudinary.com/dcraweoxj')) {
        registerUrl(val, path.join('consultations', `${doc.id}_${key}${getExt(val)}`), {
          collection: 'consultations',
          docId: doc.id,
          field: key
        });
      } else if (Array.isArray(val)) {
        val.forEach((item, i) => {
          if (typeof item === 'string' && item.includes('res.cloudinary.com/dcraweoxj')) {
            registerUrl(item, path.join('consultations', `${doc.id}_${key}_${i + 1}${getExt(item)}`), {
              collection: 'consultations',
              docId: doc.id,
              field: key,
              index: i
            });
          }
        });
      }
    }
  }

  const entries = Array.from(urlMap.values());
  console.log(`Total unique dcraweoxj URLs to backup: ${entries.length}`);
  fs.mkdirSync(BACKUP_ROOT, { recursive: true });

  // Load existing backup_images/backup_manifest.json if present to avoid re-downloading
  const oldCache = new Map();
  const oldManifestPath = path.join(__dirname, 'backup_images', 'backup_manifest.json');
  if (fs.existsSync(oldManifestPath)) {
    try {
      const oldItems = JSON.parse(fs.readFileSync(oldManifestPath, 'utf8'));
      for (const item of oldItems) {
        if (item.url && item.localPath && fs.existsSync(item.localPath) && fs.statSync(item.localPath).size > 0) {
          oldCache.set(item.url, item.localPath);
        }
      }
      console.log(`Loaded ${oldCache.size} cached files from backup_images/`);
    } catch (e) {}
  }

  let completed = 0;
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;
  const failures = [];
  const manifest = [];

  const CONCURRENCY = 5;
  let cursor = 0;

  async function worker() {
    while (cursor < entries.length) {
      const idx = cursor++;
      const entry = entries[idx];
      const destPath = path.join(BACKUP_ROOT, entry.relPath);
      try {
        let size = 0;
        if (fs.existsSync(destPath) && fs.statSync(destPath).size > 0) {
          size = fs.statSync(destPath).size;
          skipped++;
        } else if (oldCache.has(entry.url)) {
          fs.mkdirSync(path.dirname(destPath), { recursive: true });
          fs.copyFileSync(oldCache.get(entry.url), destPath);
          size = fs.statSync(destPath).size;
          skipped++;
        } else {
          size = await downloadFile(entry.url, destPath);
          downloaded++;
        }
        manifest.push({
          url: entry.url,
          relPath: entry.relPath.replace(/\\/g, '/'),
          size,
          refs: entry.refs
        });
      } catch (err) {
        failed++;
        failures.push({ url: entry.url, relPath: entry.relPath, error: err.message });
      } finally {
        completed++;
        if (completed % 25 === 0 || completed === entries.length) {
          console.log(`Progress: ${completed}/${entries.length} (new: ${downloaded}, cached: ${skipped}, failed: ${failed})`);
        }
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  fs.writeFileSync(path.join(BACKUP_ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  if (failures.length > 0) {
    fs.writeFileSync(path.join(BACKUP_ROOT, 'failures.json'), JSON.stringify(failures, null, 2), 'utf8');
  }

  console.log('DONE:', { total: entries.length, downloaded, skipped, failed, root: BACKUP_ROOT });
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
