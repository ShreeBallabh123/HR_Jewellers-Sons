/* global process */
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(200).json({
      configured: false,
      cloudName: cloudName || null,
      message: 'CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET not configured on server; using Firestore usage tracker.'
    });
  }

  try {
    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/usage`, {
      method: 'GET',
      headers: {
        Authorization: `Basic ${auth}`
      }
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return res.status(200).json({
        configured: false,
        cloudName,
        error: `Cloudinary usage API returned ${response.status}: ${errText.slice(0, 200)}`
      });
    }

    const data = await response.json();
    const creditsUsedPercent = Number(data?.credits?.used_percent ?? 0);
    const bandwidthUsedPercent = Number(data?.bandwidth?.used_percent ?? 0);
    const storageUsedPercent = Number(data?.storage?.used_percent ?? 0);
    const transformationsUsedPercent = Number(data?.transformations?.used_percent ?? 0);

    const usedPercent = Math.max(
      creditsUsedPercent,
      bandwidthUsedPercent,
      storageUsedPercent,
      transformationsUsedPercent
    );

    return res.status(200).json({
      configured: true,
      cloudName,
      plan: data?.plan || 'Free',
      usedPercent: Number(usedPercent.toFixed(1)),
      creditsUsed: Number(data?.credits?.usage ?? 0),
      creditsLimit: Number(data?.credits?.limit ?? 25),
      creditsUsedPercent,
      storageUsedPercent,
      bandwidthUsedPercent,
      transformationsUsedPercent,
      isWarning: usedPercent >= 80,
      isBlocked: usedPercent >= 90,
      checkedAt: new Date().toISOString()
    });
  } catch (err) {
    return res.status(200).json({
      configured: false,
      cloudName,
      error: err.message
    });
  }
}
