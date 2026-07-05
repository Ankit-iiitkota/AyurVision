const express = require("express");


const router = express.Router();


const {uploadImage} = require("../controllers/imageController");
const {authenticate} = require("../middlewares/authMiddleware");
const {analysisCon} = require("../controllers/analysisCon");

// Protected routes - require valid JWT (in header or cookie)
router.post("/upload", authenticate, uploadImage);
router.post("/analysis", authenticate, analysisCon);

module.exports = router;
