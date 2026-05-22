const express = require('express');
const bookingController = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/calendar/:roomId', bookingController.getBookingCalendar);
router.post('/', protect, bookingController.createBooking);
router.get('/me', protect, bookingController.getMyBookings);

module.exports = router;
