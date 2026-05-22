const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  startTrip,
  addTripPoint,
  endTrip,
  getUserTrips
} = require('../controllers/tripController');

router.post('/start', authMiddleware, startTrip);
router.post('/:tripId/point', authMiddleware, addTripPoint);
router.post('/:tripId/end', authMiddleware, endTrip);
router.get('/', authMiddleware, getUserTrips);

module.exports = router;