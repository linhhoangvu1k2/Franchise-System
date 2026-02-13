const db = require('../config/db');

// 1. Lấy danh sách tất cả cửa hàng (Kèm tên ông chủ)
exports.getAllStores = (req, res) => {
    const sql = `
        SELECT stores.*, users.full_name as owner_name 
        FROM stores 
        LEFT JOIN users ON stores.owner_id = users.id
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// 2. Tạo cửa hàng mới
exports.createStore = (req, res) => {
    const { store_code, name, address, owner_id } = req.body;

    // Validate dữ liệu
    if (!store_code || !name) {
        return res.status(400).json({ message: "Thiếu mã quán hoặc tên quán!" });
    }

    const sql = "INSERT INTO stores (store_code, name, address, owner_id) VALUES (?, ?, ?, ?)";
    db.query(sql, [store_code, name, address, owner_id], (err, result) => {
        if (err) {
            // Lỗi trùng mã quán (Duplicate entry)
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: "Mã quán này đã tồn tại!" });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: "Tạo cửa hàng thành công!", storeId: result.insertId });
    });
};

// 3. Lấy chi tiết 1 cửa hàng theo ID
exports.getStoreById = (req, res) => {
    const { id } = req.params;
    const sql = "SELECT * FROM stores WHERE id = ?";
    db.query(sql, [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: "Không tìm thấy quán!" });
        res.json(results[0]);
    });
};