const jwt = require('jsonwebtoken');
require('dotenv').config();

const authMiddleware = (req, res, next) => {
    // 1. Lấy token từ header (Thường gửi dạng: "Bearer eyJhbGciOi...")
    const tokenHeader = req.header('Authorization');
    
    if (!tokenHeader) {
        return res.status(401).json({ message: "Truy cập bị từ chối! Bạn chưa đăng nhập." });
    }

    // Cắt bỏ chữ "Bearer " để lấy đúng chuỗi token
    const token = tokenHeader.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ message: "Token không hợp lệ." });
    }

    try {
        // 2. Giải mã Token bằng chìa khóa bí mật
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        
        // 3. Gắn thông tin user vào request để các hàm phía sau dùng
        req.user = verified; 
        
        next(); // Cho phép đi tiếp
    } catch (err) {
        res.status(400).json({ message: "Token hết hạn hoặc không đúng." });
    }
};

module.exports = authMiddleware;