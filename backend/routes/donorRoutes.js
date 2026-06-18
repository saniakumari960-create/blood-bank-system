const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donorController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, donorController.getAllDonors);
router.get('/search', authMiddleware, donorController.searchDonors);
router.get('/:donor_code', authMiddleware, donorController.getDonorByCode);
router.post('/', authMiddleware, authorize('Admin', 'Staff'), donorController.registerDonor);
router.put('/:donor_code', authMiddleware, authorize('Admin', 'Staff'), donorController.updateDonor);
router.delete('/:donor_code', authMiddleware, authorize('Admin'), donorController.deleteDonor);

module.exports = router;