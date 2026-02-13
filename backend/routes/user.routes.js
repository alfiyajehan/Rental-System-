const express = require('express');
const router = express.Router();

// importing controllers
const userauth = require('../controllers/user.controller');




router.post('/signup', userauth.signup);
router.post('/login', userauth.login);
router.get('/logout', userauth.logout);


module.exports = router;