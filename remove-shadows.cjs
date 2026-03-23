const fs = require('fs');
const path = require('path');

function removeShadows(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      removeShadows(filePath);
    } else if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
      let content = fs.readFileSync(filePath, 'utf8');
      // Replace shadow-sm, shadow-md, shadow-lg, shadow-xl, shadow-2xl, shadow-inner
      // Also shadow-[...] if any
      content = content.replace(/\bshadow-(sm|md|lg|xl|2xl|inner|\[[^\]]+\])\b/g, '');
      // Also replace standalone shadow
      content = content.replace(/\bshadow\b/g, '');
      // Clean up multiple spaces
      content = content.replace(/  +/g, ' ');
      // Clean up trailing spaces in className
      content = content.replace(/ \bclassName="/g, ' className="');
      content = content.replace(/ "\b/g, '"');
      fs.writeFileSync(filePath, content, 'utf8');
    }
  }
}

removeShadows(path.join(__dirname, 'src/tools'));
console.log('Done removing shadows from src/tools/');
