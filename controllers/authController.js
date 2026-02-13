const db = require('../config/db');
const bcrypt = require('bcryptjs'); // <--- Thư viện mã hóa
const jwt = require('jsonwebtoken'); // <--- Thư viện tạo token
require('dotenv').config(); // <--- Đọc file .env

// 1. Đăng ký tài khoản mới (Có mã hóa mật khẩu)
exports.register = async (req, res) => {
    const { username, password, full_name, role, store_id } = req.body;

    if (!username || !password || !full_name) {
        return res.status(400).json({ message: "Vui lòng nhập đủ thông tin!" });
    }

    try {
        // Kiểm tra xem username đã tồn tại chưa
        const checkSql = "SELECT * FROM users WHERE username = ?";
        db.query(checkSql, [username], async (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length > 0) {
                return res.status(400).json({ message: "Tên đăng nhập đã tồn tại!" });
            }

            // --- MÃ HÓA MẬT KHẨU ---
            const salt = await bcrypt.genSalt(10); // Tạo muối (ngẫu nhiên hóa)
            const hashedPassword = await bcrypt.hash(password, salt); // Băm mật khẩu

            // Lưu vào DB (Lưu mật khẩu đã băm, KHÔNG lưu text trần)
            const sql = "INSERT INTO users (username, password, full_name, role, store_id) VALUES (?, ?, ?, ?, ?)";
            
            // Xử lý store_id (nếu không gửi lên thì là null)
            const storeIdValue = store_id ? store_id : null; 
            const roleValue = role || 'franchisee'; // Mặc định là chủ quán

            db.query(sql, [username, hashedPassword, full_name, roleValue, storeIdValue], (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ message: "Đăng ký thành công!" });
            });
        });

    } catch (error) {
        res.status(500).json({ error: "Lỗi server" });
    }
};

// 2. Đăng nhập (Có kiểm tra mã hóa & Trả về Token)
exports.login = (req, res) => {
    const { username, password } = req.body;

    const sql = "SELECT * FROM users WHERE username = ?";
    db.query(sql, [username], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length === 0) {
            return res.status(401).json({ message: "Sai tên đăng nhập hoặc mật khẩu!" });
        }

        const user = results[0];

        // --- SO SÁNH MẬT KHẨU ---
        // user.password trong DB đang là mã hóa, password gửi lên là '123456'
        // Dùng bcrypt để so sánh xem chúng có khớp nhau không
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Sai tên đăng nhập hoặc mật khẩu!" });
        }

        // --- TẠO TOKEN (THẺ BÀI) ---
        const token = jwt.sign(
            { id: user.id, role: user.role, store_id: user.store_id }, // Thông tin gói trong token
            process.env.JWT_SECRET, // Chìa khóa bí mật
            { expiresIn: '1d' } // Hết hạn sau 1 ngày
        );

        // Trả về Token và thông tin user (trừ mật khẩu)
        res.json({
            message: "Đăng nhập thành công!",
            token: token,
            user: {
                id: user.id,
                username: user.username,
                full_name: user.full_name,
                role: user.role,
                store_id: user.store_id
            }
        });
    });
};