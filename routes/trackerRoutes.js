const express = require('express');
const authenticate = require('../middleware/authMiddleware');
const trackerController = require('../controllers/trackerController');

const router = express.Router();

router.use(authenticate);

router.get('/', trackerController.getLibrary);
router.post('/', trackerController.addToLibrary);
router.put('/:id', trackerController.updateLibraryEntry);
router.delete('/:id', trackerController.removeFromLibrary);

module.exports = router;
