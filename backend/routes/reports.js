const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'report-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Test endpoint to verify database connection and storage
router.post('/test-storage', auth, async (req, res) => {
  try {
    const WasteReport = require('../models/WasteReport');
    
    // Create a test report
    const testReport = await WasteReport.create({
      reporter: req.user._id,
      location: { 
        type: 'Point', 
        coordinates: [-74.0060, 40.7128] // NYC coordinates
      },
      description: 'Test report - database storage verification',
      wasteType: 'test',
      status: 'pending'
    });

    res.json({
      success: true,
      message: 'Database storage is working!',
      testReport: testReport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database storage failed',
      error: error.message
    });
  }
});

// Routes for waste report operations
router.post('/create', auth, upload.single('image'), reportController.createReport);
router.post('/bulk', auth, reportController.createBulkReports);
router.get('/list', auth, reportController.listReports);
router.get('/my-reports', auth, reportController.getUserReports);
router.get('/test-db', reportController.testDatabase);
router.get('/location', auth, reportController.getReportsByLocation);
router.patch('/status', auth, reportController.updateReportStatus);
router.patch('/verify/:id', auth, reportController.verifyReport);

// Public route for listing (no auth required)
router.get('/', reportController.listReports);

module.exports = router;
