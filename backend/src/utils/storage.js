import multer from 'multer';
import path from 'path';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname || ''));
  }
});

function fileFilter(req, file, cb) {
  if (!file.mimetype || !/^(image|video)\//.test(file.mimetype)) {
    return cb(new Error('Only image and video uploads are allowed'));
  }
  cb(null, true);
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: Number(process.env.MAX_UPLOAD_BYTES || 10 * 1024 * 1024)
  }
});
