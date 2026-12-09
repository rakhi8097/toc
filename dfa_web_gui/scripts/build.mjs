import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const filesToCopy = ['index.html', 'styles.css', 'app.js', 'favicon.svg'];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const file of filesToCopy) {
  const srcPath = path.join(rootDir, file);
  const destPath = path.join(distDir, file);
  if (!fs.existsSync(srcPath)) {
    console.error(`Build error: Missing required source file ${file}`);
    process.exit(1);
  }
  fs.copyFileSync(srcPath, destPath);
}

// Sanity-check app.js syntax during build
const jsSource = fs.readFileSync(path.join(distDir, 'app.js'), 'utf8');
new Function(jsSource);

console.log(`Build succeeded: copied ${filesToCopy.length} static assets to dist/`);
