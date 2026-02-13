const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs'); // <--- Thêm thư viện quản lý file

// Đường dẫn thư mục lưu ảnh
const uploadDir = 'uploads/';

// --- ĐOẠN CODE MỚI: KIỂM TRA VÀ TỰ TẠO THƯ MỤC ---
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log("Đã tự động tạo thư mục uploads!");
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); // Lưu vào thư mục uploads
    },
    filename: (req, file, cb) => {
        // Đặt tên file = timestamp + đuôi file gốc
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

router.post('/', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "Chưa chọn file!" });
    }
    
    // Trả về đường dẫn chuẩn (dùng dấu / thay vì \ để tránh lỗi trên Windows)
    const imageUrl = `/uploads/${req.file.filename}`;
    
    res.json({ url: imageUrl });
});

module.exports = router;