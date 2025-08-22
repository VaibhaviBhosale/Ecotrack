const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
const resolved = path.join(__dirname, '..', uploadDir);

// ensure dir exists
if (!fs.existsSync(resolved)) fs.mkdirSync(resolved, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, resolved); },
  filename: function (req, file, cb) {
    const safeName = Date.now() + '-' + file.originalname.replace(/\s+/g, '-');
    cb(null, safeName);
  }
});

const fileFilter = (req, file, cb) => {
  // accept images only
  if (!file.mimetype.startsWith('image/')) {
    cb(new Error('Only image files are allowed!'), false);
  } else {
    cb(null, true);
  }
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
