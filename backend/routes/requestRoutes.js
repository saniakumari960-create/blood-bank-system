const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, requestController.getAllRequests);
router.get('/urgent', authMiddleware, requestController.getUrgentRequests);
router.post('/', authMiddleware, authorize('Admin', 'Staff', 'Doctor'), requestController.createRequest);
router.put('/:request_id/status', authMiddleware, authorize('Admin', 'Staff'), requestController.updateRequestStatus);

module.exports = router;