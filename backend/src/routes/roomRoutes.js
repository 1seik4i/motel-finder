const express = require('express');
const roomController = require('../controllers/roomController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', roomController.getRooms);
router.get('/me/rooms', protect, authorize('host', 'admin'), roomController.getMyRooms);
router.get('/me/bookings', protect, authorize('host', 'admin'), roomController.getHostBookings);
router.get('/:id', roomController.getRoomById);
router.post('/', protect, authorize('host', 'admin'), roomController.createRoom);
router.patch('/:id', protect, authorize('host', 'admin'), roomController.updateRoom);
router.delete('/:id', protect, authorize('host', 'admin'), roomController.deleteRoom);

module.exports = router;
