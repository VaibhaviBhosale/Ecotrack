const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');
const { collectReport } = require('../controllers/collectionController');

router.post('/collect', auth, permit('collector'), collectReport);

module.exports = router;
