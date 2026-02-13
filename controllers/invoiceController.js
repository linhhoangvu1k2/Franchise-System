const db = require('../config/db');

// 1. Chức năng CHỐT SỔ THÁNG (Generate Invoices)
// API này sẽ được gọi khi hết tháng (VD: Ngày 1/3 gọi để tính tiền tháng 2)
exports.generateMonthlyInvoices = (req, res) => {
    const { month, year } = req.body;

    if (!month || !year) {
        return res.status(400).json({ message: "Vui lòng chọn tháng và năm để chốt sổ!" });
    }

    // --- Bước 1: Tìm tất cả các quán có phát sinh doanh thu trong tháng đó ---
    // Kèm theo % phí của hợp đồng đang Active
    const sql = `
        SELECT 
            s.id as store_id, 
            s.name as store_name,
            c.royalty_percent,
            SUM(d.amount) as total_revenue
        FROM stores s
        JOIN contracts c ON s.id = c.store_id 
        JOIN daily_revenues d ON s.id = d.store_id
        WHERE 
            c.status = 'active' 
            AND MONTH(d.report_date) = ? 
            AND YEAR(d.report_date) = ?
            AND d.status != 'rejected' -- Chỉ tính các báo cáo hợp lệ
        GROUP BY s.id, c.royalty_percent
    `;

    db.query(sql, [month, year], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        if (results.length === 0) {
            return res.status(404).json({ message: "Không tìm thấy doanh thu nào trong tháng này để tính phí." });
        }

        // --- Bước 2: Duyệt qua từng quán để tính tiền và tạo hóa đơn ---
        let processedCount = 0;
        
        results.forEach((row) => {
            // Công thức: Phí = Tổng thu * (Phần trăm / 100)
            const feeAmount = row.total_revenue * (row.royalty_percent / 100);

            // Kiểm tra xem hóa đơn tháng này đã tạo chưa (tránh tạo trùng)
            const checkSql = "SELECT id FROM invoices WHERE store_id = ? AND month = ? AND year = ?";
            
            db.query(checkSql, [row.store_id, month, year], (err, existing) => {
                if (!err && existing.length === 0) {
                    // Chưa có thì Insert
                    const insertSql = `
                        INSERT INTO invoices (store_id, month, year, total_revenue, fee_amount, status)
                        VALUES (?, ?, ?, ?, ?, 'unpaid')
                    `;
                    db.query(insertSql, [row.store_id, month, year, row.total_revenue, feeAmount]);
                }
            });
            processedCount++;
        });

        res.status(200).json({ 
            message: `Đã xử lý tính phí thành công cho ${processedCount} cửa hàng!`,
            details: results 
        });
    });
};

// 2. Lấy danh sách hóa đơn (Để Admin xem ai nợ tiền)
exports.getAllInvoices = (req, res) => {
    const sql = `
        SELECT invoices.*, stores.name as store_name 
        FROM invoices
        JOIN stores ON invoices.store_id = stores.id
        ORDER BY created_at DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// 3. Lấy hóa đơn của riêng 1 cửa hàng
exports.getInvoicesByStore = (req, res) => {
    const { storeId } = req.params;
    
    const sql = `
        SELECT * FROM invoices 
        WHERE store_id = ? 
        ORDER BY year DESC, month DESC
    `;
    
    db.query(sql, [storeId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// 4. Admin xác nhận đã thu tiền
exports.markAsPaid = (req, res) => {
    const { id } = req.params; // Lấy ID hóa đơn

    const sql = "UPDATE invoices SET status = 'paid' WHERE id = ?";
    
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Đã xác nhận thanh toán thành công!" });
    });
};