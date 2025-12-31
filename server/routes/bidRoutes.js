const express = require('express');
const router = express.Router();
const bidController = require('../controllers/bidController');
const verifyToken = require('../middleware/authMiddleware');

// Public read (or protected if you prefer)
router.get('/active', bidController.getActiveAuctions);

// Protected Actions
router.post('/place', verifyToken, bidController.placeBid);
router.get('/history/:auctionId', verifyToken, bidController.getBidHistory);

module.exports = router;