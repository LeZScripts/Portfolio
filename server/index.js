import express from 'express';
import contact from '../api/contact.js';

if (fs.existsSync('.env')) process.loadEnvFile();
import { fileURLToPath } from 'url';
import path from 'path';

import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

if (process.env.SYNC_LOCAL_MEDIA === "true") try {
  const brainDir = '/home/lezscripts/.gemini/antigravity/brain/b873d450-24ff-4037-9180-637561b12405';
  const publicDir = path.join(__dirname, '../public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const travelDir = path.join(publicDir, 'travel');
  if (!fs.existsSync(travelDir)) {
    fs.mkdirSync(travelDir, { recursive: true });
  }

  const tempMediaDir = path.join(brainDir, '.tempmediaStorage');

  let allMediaFiles = [];

  if (fs.existsSync(brainDir)) {
    fs.readdirSync(brainDir).forEach(f => {
      if (f.startsWith('media_') || f.startsWith('media__')) {
        const full = path.join(brainDir, f);
        try {
          const stat = fs.statSync(full);
          if (stat.isFile()) allMediaFiles.push({ path: full, time: stat.mtimeMs, name: f });
        } catch (err) {}
      }
    });
  }

  if (fs.existsSync(tempMediaDir)) {
    fs.readdirSync(tempMediaDir).forEach(f => {
      const full = path.join(tempMediaDir, f);
      try {
        const stat = fs.statSync(full);
        if (stat.isFile()) allMediaFiles.push({ path: full, time: stat.mtimeMs, name: f });
      } catch (err) {}
    });
  }

  allMediaFiles.sort((a, b) => b.time - a.time);

  console.log('=== LATEST 10 MEDIA FILES FOUND ===');
  allMediaFiles.slice(0, 10).forEach(m => console.log(m.name, new Date(m.time).toISOString()));

  const latestPhotos = allMediaFiles.slice(0, 25);
  latestPhotos.forEach((item, index) => {
    const ext = path.extname(item.name) || '.png';
    const dest = path.join(travelDir, `travel_${index + 1}${ext}`);
    fs.copyFileSync(item.path, dest);
    console.log(`Copied ${item.name} -> travel_${index + 1}${ext}`);
  });

  const assets = [
    { src: path.join(brainDir, 'media__1787465950415.png'), dest: path.join(publicDir, 'profile.png') },
    { src: path.join(brainDir, 'media__1787470371683.png'), dest: path.join(publicDir, 'logo.png') },
    { src: path.join(brainDir, 'album_until_i_found_you_1787464346557.png'), dest: path.join(publicDir, 'until_i_found_you.png') }
  ];

  assets.forEach(({ src, dest }) => {
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
    }
  });
} catch (e) {
  console.error('Asset sync note:', e.message);
}

app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'portfolio-api' }));

app.post('/api/contact', contact);

app.use(express.static(path.join(__dirname, '../dist')));
app.get(/.*/, (_req, res) => res.sendFile(path.join(__dirname, '../dist/index.html')));

app.listen(PORT, () => console.log(`Portfolio API running on http://localhost:${PORT}`));
