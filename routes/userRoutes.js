const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// GET /api/users -> Xem danh sách
router.get('/', userController.getAllUsers);

// PUT /api/users/:id -> Sửa user (đổi quyền, reset pass)
router.put('/:id', userController.updateUser);

// DELETE /api/users/:id -> Xóa user
router.delete('/:id', userController.deleteUser);

module.exports = router;