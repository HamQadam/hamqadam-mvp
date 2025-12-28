// backend/middleware/upload.middleware.js
// ---------------------------------------
// این فایل مسئول تنظیمات Multer برای مدیریت آپلود فایل‌ها است.

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = 'backend/uploads/'; // مسیر آپلود نسبت به روت پروژه
        // اگر پوشه وجود نداشت آن را ایجاد کن
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // برای جلوگیری از تداخل نام، یک timestamp به ابتدای نام فایل اضافه می‌شود
        const safeFilename = path.basename(file.originalname).replace(/[^a-zA-Z0-9.\-_]/g, '');
        cb(null, `${Date.now()}-${safeFilename}`);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 5 // محدودیت حجم فایل: 5 مگابایت
    },
    fileFilter: (req, file, cb) => {
        // فقط فایل‌های تصویری را قبول کن
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (mimetype && extname) {
            return cb(null, true);
        }
        cb("Error: File upload only supports the following filetypes - " + filetypes);
    }
});

module.exports = upload;
