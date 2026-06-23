const express = require('express');
const {protect} = require('../middleware/authMiddleware');
const {admin} = require('../middleware/adminMiddleware');
const {getadminstats}= require("../controllers/analyticsController");

const router = express.Router();

router.get('/', protect, admin,getadminstats);


module.exports = router;