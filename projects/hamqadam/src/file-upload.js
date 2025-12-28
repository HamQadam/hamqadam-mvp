// src/upload.js یا هر فایلی که این کد داخلشه
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const uploadPath = path.join(__dirname, "../uploads");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const safeFilename = path.basename(file.originalname);
        cb(null, `${Date.now()}-${safeFilename}`);
    }
});

const upload = multer({ storage });

module.exports = {
    upload
};
