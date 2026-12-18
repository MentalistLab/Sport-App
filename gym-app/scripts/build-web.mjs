// Baut die Web-Version (dist/) und ergänzt Startbildschirm-Symbol, Vollbild-Modus und dunklen Hintergrund.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

execSync('npx expo export -p web', { stdio: 'inherit' });

const tags = [
  '<meta name="theme-color" content="#000000">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="Hantel">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  '<link rel="manifest" href="/manifest.json">',
  '<style>html,body{background-color:#000}</style>',
].join('');

let html = readFileSync('dist/index.html', 'utf8');
html = html.replace(/<meta name="viewport" content="[^"]*"\s*\/?>/, '<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover">');
html = html.replace('<html lang="en">', '<html lang="de">').replace('</head>', tags + '</head>');
writeFileSync('dist/index.html', html);
console.log('dist/index.html ergänzt');
