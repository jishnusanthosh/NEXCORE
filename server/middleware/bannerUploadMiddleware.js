
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadPath = "uploads/banners";

// CREATE BANNER UPLOAD DIRECTORY
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// IMAGE STORAGE
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const filename = `${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${extension}`;

    cb(null, filename);
  },
});

// IMAGE VALIDATION
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
  };

  const extension = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = allowedTypes[file.mimetype];

  if (!allowedExtensions || !allowedExtensions.includes(extension)) {
    return cb(
      new Error("Only JPG, JPEG, PNG and WebP images are allowed")
    );
  }

  cb(null, true);
};

// MULTER CONFIGURATION
const bannerUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 20,
  },
});

export default bannerUpload;
