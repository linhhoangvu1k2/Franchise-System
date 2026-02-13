const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');

// POST /api/invoices/generate -> Kích hoạt tính tiền tháng
router.post('/generate', invoiceController.generateMonthlyInvoices);

// GET /api/invoices -> Xem danh sách nợ
router.get('/', invoiceController.getAllInvoices);

router.get('/store/:storeId', invoiceController.getInvoicesByStore);

router.put('/:id/pay', invoiceController.markAsPaid);

module.exports = router;