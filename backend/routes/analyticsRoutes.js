const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/stats', authMiddleware, analyticsController.getDashboardStats);
router.get('/blood-stats', authMiddleware, analyticsController.getBloodStats);
router.get('/donor-of-month', authMiddleware, analyticsController.getDonorOfMonth);
router.get('/donors-by-city', authMiddleware, analyticsController.getDonorsByCity);
router.get('/recent-activity', authMiddleware, analyticsController.getRecentActivity);
router.get('/trends', authMiddleware, analyticsController.getMonthlyTrends);
router.get('/request-analytics', authMiddleware, analyticsController.getRequestAnalytics);

module.exports = router;