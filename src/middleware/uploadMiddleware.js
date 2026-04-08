const path = require("path");
const multer = require("multer");

const createStorage = (folderName) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(__dirname, `../../uploads/${folderName}`));
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const safeName = file.originalname
        .replace(ext, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 40);

      cb(null, `${Date.now()}-${safeName}${ext}`);
    }
  });

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image uploads are allowed."));
  }
};

const uploadBookImage = multer({
  storage: createStorage("books"),
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

const uploadVerificationImage = multer({
  storage: createStorage("verifications"),
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = {
  uploadBookImage,
  uploadVerificationImage
};
