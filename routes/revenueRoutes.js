const express = require('express');
const router = express.Router();
const revenueController = require('../controllers/revenueController');

// POST /api/revenues -> Gửi báo cáo
router.post('/', revenueController.createRevenue);

// GET /api/revenues/store/1 -> Xem lịch sử quán ID 1
router.get('/store/:storeId', revenueController.getRevenuesByStore);

router.get('/pending', revenueController.getPendingRevenues); // Admin xem list chờ
router.put('/:id/approve', revenueController.approveRevenue); // Admin bấm duyệt

module.exports = router;