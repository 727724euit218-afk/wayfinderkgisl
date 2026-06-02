const fs = require('fs');
const path = require('path');

const target = 'c:\\Users\\Sangamitra Pugal\\OneDriveDesktop';

if (fs.existsSync(target)) {
  fs.rmSync(target, { recursive: true, force: true });
  console.log('Successfully cleaned up OneDriveDesktop directory!');
} else {
  console.log('OneDriveDesktop directory does not exist.');
}
