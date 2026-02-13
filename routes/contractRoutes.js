const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contractController');

// GET /api/contracts -> Xem tất cả
router.get('/', contractController.getAllContracts);

// POST /api/contracts -> Tạo mới
router.post('/', contractController.createContract);

module.exports = router;