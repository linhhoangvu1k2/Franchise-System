const db = require('../config/db');
const bcrypt = require('bcryptjs');

// 1. Lấy danh sách tất cả User (kèm tên cửa hàng nếu có)
exports.getAllUsers = (req, res) => {
    const sql = `
        SELECT users.id, users.username, users.full_name, users.role, users.store_id, stores.name as store_name 
        FROM users 
        LEFT JOIN stores ON users.store_id = stores.id
        ORDER BY users.id DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// 2. Sửa thông tin User (Quyền, Store, Reset Pass)
exports.updateUser = async (req, res) => {
    const { id } = req.params;
    const { full_name, role, store_id, password } = req.body;

    // Logic: Nếu có gửi password mới lên thì mã hóa, không thì giữ nguyên pass cũ
    try {
        let sql = "";
        let params = [];

        if (password && password.trim() !== "") {
            // Có đổi mật khẩu
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            
            sql = "UPDATE users SET full_name = ?, role = ?, store_id = ?, password = ? WHERE id = ?";
            params = [full_name, role, store_id || null, hashedPassword, id];
        } else {
            // Không đổi mật khẩu
            sql = "UPDATE users SET full_name = ?, role = ?, store_id = ? WHERE id = ?";
            params = [full_name, role, store_id || null, id];
        }

        db.query(sql, params, (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Cập nhật tài khoản thành công!" });
        });

    } catch (error) {
        res.status(500).json({ error: "Lỗi Server" });
    }
};

// 3. Xóa tài khoản
exports.deleteUser = (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM users WHERE id = ?";
    
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Đã xóa tài khoản vĩnh viễn!" });
    });
};