const fs = require("fs");
const path = require("path");

const ensureUploadDirs = () => {
  const dirs = [
    path.join(__dirname, "../../uploads"),
    path.join(__dirname, "../../uploads/books"),
    path.join(__dirname, "../../uploads/verifications")
  ];

  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

module.exports = ensureUploadDirs;
