// Turns the SVG files of draw.py into pictures/routines/*.webp, so that every device shows
// the same lines. Needs Playwright with Chromium, and ffmpeg.
//
//   node tools/routines/render.js FOLDER_WITH_SVG
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const OUT = path.join(__dirname, '../../pictures/routines');
const SCALE = 2.4; // 1200 pixels wide

(async () => {
    const folder = process.argv[2];
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 500, height: 430 }, deviceScaleFactor: SCALE });
    for (const file of fs.readdirSync(folder).filter(name => name.endsWith('.svg'))) {
        const png = path.join(folder, file.replace('.svg', '.png'));
        await page.setContent(`<body style="margin:0">${fs.readFileSync(path.join(folder, file), 'utf8')}`);
        await page.screenshot({ path: png });
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-quality', '82', path.join(OUT, file.replace('.svg', '.webp'))]);
    }
    await browser.close();
})();
