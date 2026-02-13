const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Đăng ký tài khoản (Admin tạo user hoặc user tự đăng ký)
router.post('/register', authController.register);

// Đăng nhập (Lấy Token)
router.post('/login', authController.login);

module.exports = router;