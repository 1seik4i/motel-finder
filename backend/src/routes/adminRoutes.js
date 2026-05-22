const express = require('express');
const adminController = require('../controllers/adminController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.get('/rooms', adminController.getRooms);
router.post('/rooms', adminController.createRoom);
router.patch('/rooms/:id', adminController.updateRoom);
router.delete('/rooms/:id', adminController.deleteRoom);
router.patch('/rooms/:id/schedule', adminController.updateRoomSchedule);
router.get('/bookings', adminController.getBookings);
router.patch('/bookings/:id', adminController.updateBooking);
router.delete('/users/:id', adminController.deleteUser);
router.patch('/users/:id/password', adminController.updateUserPassword);

module.exports = router;
