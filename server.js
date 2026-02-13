const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
// const db = require('./config/db'); // Không cần import ở đây nữa, controller lo rồi

// Import Routes
const authRoutes = require('./routes/authRoutes');
const storeRoutes = require('./routes/storeRoutes');
const contractRoutes = require('./routes/contractRoutes');
const revenueRoutes = require('./routes/revenueRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const userRoutes = require('./routes/userRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const uploadRoutes = require('./routes/uploadRoutes');


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json()); // Quan trọng: Để đọc được req.body

// --- CẤU HÌNH THƯ MỤC ẢNH (MỚI) ---
// Giúp truy cập ảnh qua đường dẫn: http://localhost:5000/uploads/ten_anh.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// SỬ DỤNG ROUTES
// Mọi đường dẫn bắt đầu bằng /api/auth sẽ do authRoutes xử lý
app.use('/api/auth', authRoutes);

app.use('/api/stores', authMiddleware , storeRoutes);
app.use('/api/contracts', authMiddleware , contractRoutes);
app.use('/api/revenues', authMiddleware , revenueRoutes);
app.use('/api/invoices', authMiddleware , invoiceRoutes);
app.use('/api/users', authMiddleware , userRoutes);
app.use('/api/upload', authMiddleware, uploadRoutes);

// Route mặc định (Health Check)
app.get('/', (req, res) => {
    res.send('Server Franchise đang chạy ngon lành!');
});

app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});