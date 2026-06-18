const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, inventoryController.getAllInventory);
router.get('/alerts', authMiddleware, inventoryController.getLowStockAlerts);
router.put('/:blood_group', authMiddleware, authorize('Admin', 'Staff'), inventoryController.updateInventory);
router.post('/add', authMiddleware, authorize('Admin', 'Staff'), inventoryController.addInventory);

module.exports = router;