/**
 * build.js – esbuild bundler cho YouTube Human Typer Extension
 * Bundle tất cả ES modules thành file tương thích Chrome Extension MV3
 */
import * as esbuild from 'esbuild';
import { mkdirSync } from 'fs';

// Tạo thư mục dist
mkdirSync('./dist', { recursive: true });

console.log('🔨 Building YouTube Human Typer Extension...\n');

// 1. Bundle Content Script (IIFE – không dùng import/export)
await esbuild.build({
  entryPoints: ['src/content/content.js'],
  bundle: true,
  outfile: 'dist/content.bundle.js',
  format: 'iife',        // Chrome content scripts cần IIFE
  platform: 'browser',
  target: ['chrome100'],
  minify: false,         // false để dễ debug
  sourcemap: false,
  define: {
    'process.env.NODE_ENV': '"production"'
  }
});
console.log('✅ dist/content.bundle.js – Content script bundled');

// 2. Bundle Popup (ESM – popup.html có thể dùng type="module")
await esbuild.build({
  entryPoints: ['src/controllers/PopupController.js'],
  bundle: true,
  outfile: 'dist/popup.bundle.js',
  format: 'esm',
  platform: 'browser',
  target: ['chrome100'],
  minify: false,
  sourcemap: false,
});
console.log('✅ dist/popup.bundle.js – Popup controller bundled');

console.log('\n🚀 Build completed! Load D:\\code\\youtube-human-commenter-ext into Chrome.');
