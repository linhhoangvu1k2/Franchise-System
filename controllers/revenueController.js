const db = require('../config/db');

// 1. Báo cáo doanh thu (Tạo mới)
exports.createRevenue = (req, res) => {
    // Lấy thông tin từ Token
    const { store_id } = req.user; 
    const { report_date, amount, image_url } = req.body; // <--- Có thêm image_url

    // Kiểm tra xem ngày này đã báo cáo chưa
    const checkSql = "SELECT * FROM daily_revenues WHERE store_id = ? AND report_date = ?";
    db.query(checkSql, [store_id, report_date], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length > 0) {
            return res.status(400).json({ message: "Ngày này đã báo cáo rồi!" });
        }

        // Nếu chưa, thì thêm mới
        const sql = "INSERT INTO daily_revenues (store_id, report_date, amount, image_url) VALUES (?, ?, ?, ?)";
        // Lưu ý: image_url có thể null nếu họ không up ảnh
        db.query(sql, [store_id, report_date, amount, image_url || null], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: "Báo cáo thành công!" });
        });
    });
};

// 2. Lấy lịch sử doanh thu của 1 cửa hàng
exports.getRevenuesByStore = (req, res) => {
    const { storeId } = req.params;
    
    // Chỉ cho phép xem nếu là Admin hoặc đúng chủ cửa hàng đó
    if (req.user.role !== 'admin' && req.user.store_id != storeId) {
        return res.status(403).json({ message: "Bạn không có quyền xem dữ liệu cửa hàng khác!" });
    }

    const sql = "SELECT * FROM daily_revenues WHERE store_id = ? ORDER BY report_date DESC";
    db.query(sql, [storeId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// 3. (ADMIN) Lấy tất cả báo cáo đang chờ duyệt
exports.getPendingRevenues = (req, res) => {
    const sql = `
        SELECT daily_revenues.*, stores.name as store_name 
        FROM daily_revenues
        JOIN stores ON daily_revenues.store_id = stores.id
        WHERE daily_revenues.status = 'pending'
        ORDER BY report_date DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// 4. (ADMIN) Duyệt báo cáo
exports.approveRevenue = (req, res) => {
    const { id } = req.params;
    const sql = "UPDATE daily_revenues SET status = 'approved' WHERE id = ?";
    
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Đã duyệt báo cáo thành công!" });
    });
};

// 5. Cập nhật báo cáo (Chức năng Sửa - Có logic CHẶN KHÓA SỔ)
exports.updateRevenue = (req, res) => {
    const { id } = req.params;
    const { amount, image_url } = req.body;

    // BƯỚC 1: Lấy thông tin ngày báo cáo của bản ghi này để biết nó thuộc tháng nào
    const getSql = "SELECT * FROM daily_revenues WHERE id = ?";
    db.query(getSql, [id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: "Không tìm thấy báo cáo" });
        
        const revenue = results[0];
        const date = new Date(revenue.report_date);
        const month = date.getMonth() + 1; // getMonth() trả về 0-11
        const year = date.getFullYear();
        const storeId = revenue.store_id;

        // BƯỚC 2: Kiểm tra xem tháng đó đã có Hóa Đơn (Invoice) chưa?
        const checkLockSql = "SELECT * FROM invoices WHERE store_id = ? AND month = ? AND year = ?";
        db.query(checkLockSql, [storeId, month, year], (err, invResults) => {
            if (invResults.length > 0) {
                // NẾU CÓ RỒI -> CHẶN NGAY
                return res.status(400).json({ 
                    message: `Tháng ${month}/${year} đã chốt sổ (xuất hóa đơn). Không thể chỉnh sửa!` 
                });
            }

            // BƯỚC 3: Nếu chưa chốt -> Cho phép sửa
            const updateSql = "UPDATE daily_revenues SET amount = ?, image_url = ? WHERE id = ?";
            // Nếu không gửi image mới thì giữ nguyên image cũ
            const newImage = image_url !== undefined ? image_url : revenue.image_url;
            
            db.query(updateSql, [amount, newImage, id], (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: "Cập nhật thành công!" });
            });
        });
    });
};