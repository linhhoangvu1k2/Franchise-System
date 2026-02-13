const db = require('../config/db');

// 1. Lấy danh sách hợp đồng (Kèm tên cửa hàng để dễ nhìn)
exports.getAllContracts = (req, res) => {
    const sql = `
        SELECT contracts.*, stores.name as store_name 
        FROM contracts 
        JOIN stores ON contracts.store_id = stores.id
        ORDER BY contracts.id DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// 2. Tạo hợp đồng mới
exports.createContract = (req, res) => {
    const { store_id, start_date, end_date, royalty_percent } = req.body;

    // Validate dữ liệu
    if (!store_id || !start_date || !end_date || !royalty_percent) {
        return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin hợp đồng!" });
    }

    const sql = `
        INSERT INTO contracts (store_id, start_date, end_date, royalty_percent, status) 
        VALUES (?, ?, ?, ?, 'active')
    `;

    db.query(sql, [store_id, start_date, end_date, royalty_percent], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        res.status(201).json({ 
            message: "Tạo hợp đồng thành công!", 
            contractId: result.insertId 
        });
    });
};