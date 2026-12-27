// Рисует PNG-иконки приложения из public/favicon.svg: npm run icons
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const square = svg.replace('rx="15"', 'rx="0"');
const out = (name) => new URL(`../public/${name}`, import.meta.url).pathname;

const browser = await chromium.launch();
const page = await browser.newPage();
const render = async (name, size, source, scale = 1) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>body{margin:0;background:${scale < 1 ? '#0f6658' : 'transparent'};display:grid;place-items:center;height:100vh}svg{width:${size * scale}px;height:${size * scale}px;display:block}</style>${source}`,
  );
  await page.screenshot({ path: out(name), omitBackground: true });
};
await render('icon-192.png', 192, svg);
await render('icon-512.png', 512, svg);
// У maskable Android обрезает края: рисунок меньше, фон во весь квадрат
await render('icon-maskable-512.png', 512, square, 0.8);
await render('apple-touch-icon.png', 180, square);
await browser.close();
