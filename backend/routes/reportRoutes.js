const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');
const upload = require('../middleware/upload');

const { createReport, listReports, verifyReport } = require('../controllers/reportController');

// public listing
router.get('/', listReports);

// protected create (form-data: lat, lng, description, wasteType, file field 'image')
router.post('/', auth, (req, res, next) => {
  // use multer single file middleware
  const uploader = upload.single('image');
  uploader(req, res, function (err) {
    if (err) return next(err);
    next();
  });
}, createReport);

// verify (collector or admin)
router.post('/:id/verify', auth, permit('collector', 'admin'), verifyReport);

module.exports = router;



// import express from "express";
// import { createReport, getUserReports } from "../controllers/reportController.js";
// import authMiddleware from "../middleware/authMiddleware.js";

// const router = express.Router();

// // User must be logged in
// router.post("/", authMiddleware, createReport);
// router.get("/my-reports", authMiddleware, getUserReports);

// export default router;
