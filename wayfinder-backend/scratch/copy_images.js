const fs = require('fs');
const path = require('path');

const srcDir = 'C:\\Users\\Sangamitra Pugal\\.gemini\\antigravity\\brain\\96baeb73-d4a4-4f67-9aea-1b583a43507f';
const destDir = 'c:\\Users\\Sangamitra Pugal\\OneDrive\\Desktop\\internship\\wayfinderdev\\wayfinder-frontend\\public\\maps';

const fileMapping = {
  'media__1780307483372.jpg': 'kgisl_floor1.jpg',
  'media__1780307494485.jpg': 'kgisl_floor2.jpg',
  'media__1780307504948.jpg': 'kgisl_floor3.jpg',
  'media__1780307583267.jpg': 'kgisl_floor4.jpg',
  'media__1780307566754.jpg': 'kgisl_floor5.jpg',
};

function copyFiles() {
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
    console.log(`Created destination directory: ${destDir}`);
  }

  for (const [srcName, destName] of Object.entries(fileMapping)) {
    const srcPath = path.join(srcDir, srcName);
    const destPath = path.join(destDir, destName);

    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, destPath);
      console.log(`Copied: ${srcName} -> ${destName}`);
    } else {
      console.error(`Source file not found: ${srcPath}`);
    }
  }
  console.log('Copy operation completed!');
}

copyFiles();
