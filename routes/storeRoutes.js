const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');

// GET /api/stores -> Lấy danh sách
router.get('/', storeController.getAllStores);

// POST /api/stores -> Tạo mới
router.post('/', storeController.createStore);

// GET /api/stores/1 -> Xem chi tiết quán ID 1
router.get('/:id', storeController.getStoreById);

module.exports = router;