const express = require('express');
const {
  createFee,
  markFeePaid,
  getFeesForStudent,
  getOverdueFees,
  getAllFees,
  deleteFee,
} = require('../controllers/fee.controller');
const { authMiddleware, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/all', requireRole('ADMIN'), getAllFees);
router.post('/', requireRole('ADMIN'), createFee);
router.get('/overdue', requireRole('ADMIN'), getOverdueFees);
router.patch('/:id/pay', requireRole('ADMIN'), markFeePaid);
router.get('/student/:studentId', requireRole('ADMIN', 'STUDENT'), getFeesForStudent);
router.delete('/:id', requireRole('ADMIN'), deleteFee);

module.exports = router;