const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

const { createRental } = require('../controllers/rental.controller');


router.post('/', auth, createRental);


module.exports = router;