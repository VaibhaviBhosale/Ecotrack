const WasteReport = require('../models/WasteReport');
const User = require('../models/User');
const mongoose = require('mongoose');
const fs = require('fs');
const { verifyWaste } = require('../services/imageVerifyService');

// Create a single waste report with optimized database operations
exports.createReport = async (req, res) => {
  try {
    const { lat, lng, description, wasteType } = req.body;
    
    // Input validation
    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }
    
    if (!description || description.trim().length === 0) {
      return res.status(400).json({ message: 'Description is required' });
    }

    // Validate coordinates
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    
    if (isNaN(latitude) || isNaN(longitude) || 
        latitude < -90 || latitude > 90 || 
        longitude < -180 || longitude > 180) {
      return res.status(400).json({ message: 'Invalid coordinates' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    // Verify image content using Gemini before creating the report
    if (req.file && req.file.path) {
      console.log('🔍 Starting image verification for:', req.file.path);
      console.log('🔑 API Key present:', !!process.env.GEMINI_API_KEY);
      console.log('📊 Threshold:', process.env.WASTE_VERIFY_THRESHOLD);
      try {
        const { isWaste, score, reason } = await verifyWaste(req.file.path);
        console.log('✅ Verification result:', { isWaste, score, reason });
        const threshold = parseFloat(process.env.WASTE_VERIFY_THRESHOLD || '0.6');
        if (!isWaste || score < threshold) {
          console.log('❌ Image rejected - not waste or below threshold');
          // Delete the uploaded file on rejection
          try { fs.unlinkSync(req.file.path); } catch (e) { console.warn('Failed to delete rejected image:', e.message); }
          return res.status(400).json({
            success: false,
            message: 'Image does not appear to show waste. Please upload a clearer photo of the waste.',
            score,
            reason
          });
        }
        console.log('✅ Image accepted - appears to be waste');
      } catch (vErr) {
        console.error('💥 Verification error:', vErr.message);
        // If verifier fails, reject to avoid false positives
        try { fs.unlinkSync(req.file.path); } catch (e) { /* ignore */ }
        return res.status(400).json({
          success: false,
          message: 'Image verification failed. Please try another photo.',
          error: vErr.message
        });
      }
    } else {
      console.log('ℹ️  No image uploaded, skipping verification');
    }

    // Create report with optimized data structure
    const reportData = {
      reporter: req.user._id,
      imageUrl,
      location: { 
        type: 'Point', 
        coordinates: [longitude, latitude] // [lng, lat] for GeoJSON
      },
      description: description.trim(),
      wasteType: wasteType || 'general'
    };

    // Use create() instead of new + save() for better performance
    const report = await WasteReport.create(reportData);
    
    // Populate only necessary fields to reduce data transfer
    const populatedReport = await WasteReport.findById(report._id)
      .populate('reporter', 'name email totalPoints')
      .lean(); // Use lean() for better performance when no modifications needed

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: populatedReport
    });

  } catch (err) {
    console.error('Error creating report:', err);
    
    // Handle specific MongoDB errors
    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        success: false,
        message: 'Validation error', 
        errors: Object.values(err.errors).map(e => e.message) 
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Server error while creating report' 
    });
  }
};

// Bulk create multiple reports efficiently
exports.createBulkReports = async (req, res) => {
  try {
    const { reports } = req.body;
    
    if (!Array.isArray(reports) || reports.length === 0) {
      return res.status(400).json({ message: 'Reports array is required' });
    }

    if (reports.length > 100) {
      return res.status(400).json({ message: 'Maximum 100 reports allowed per bulk operation' });
    }

    // Validate and prepare bulk data
    const bulkData = reports.map(report => {
      const { lat, lng, description, wasteType } = report;
      
      if (!lat || !lng || !description) {
        throw new Error('Each report must have lat, lng, and description');
      }

      return {
        reporter: req.user._id,
        location: { 
          type: 'Point', 
          coordinates: [parseFloat(lng), parseFloat(lat)] 
        },
        description: description.trim(),
        wasteType: wasteType || 'general',
        createdAt: new Date()
      };
    });

    // Use insertMany for efficient bulk insertion
    const createdReports = await WasteReport.insertMany(bulkData, { 
      ordered: false, // Continue on individual failures
      lean: true 
    });

    res.status(201).json({
      success: true,
      message: `${createdReports.length} reports created successfully`,
      data: createdReports
    });

  } catch (err) {
    console.error('Error creating bulk reports:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error while creating bulk reports',
      error: err.message 
    });
  }
};

// Enhanced list reports with efficient pagination and filtering
exports.listReports = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      reporter, 
      wasteType,
      startDate,
      endDate,
      nearLat,
      nearLng,
      maxDistance = 1000 // meters
    } = req.query;

    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (reporter) filter.reporter = reporter;
    if (wasteType) filter.wasteType = wasteType;
    
    // Date range filtering
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Geospatial filtering
    if (nearLat && nearLng) {
      filter.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(nearLng), parseFloat(nearLat)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      };
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // Cap at 100
    const skip = (pageNum - 1) * limitNum;

    // Use Promise.all for parallel execution
    const [total, reports] = await Promise.all([
      WasteReport.countDocuments(filter),
      WasteReport.find(filter)
        .populate('reporter', 'name email totalPoints')
        .populate('collection', 'scheduledDate status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean() // Better performance for read-only data
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: reports,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1
      }
    });

  } catch (err) {
    console.error('Error listing reports:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching reports' 
    });
  }
};

// Efficient batch status update
exports.updateReportStatus = async (req, res) => {
  try {
    const { reportIds, status } = req.body;
    
    if (!Array.isArray(reportIds) || reportIds.length === 0) {
      return res.status(400).json({ message: 'Report IDs array is required' });
    }

    if (!['pending', 'verified', 'collected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    // Validate ObjectIds
    const validIds = reportIds.filter(id => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length !== reportIds.length) {
      return res.status(400).json({ message: 'Invalid report IDs provided' });
    }

    // Bulk update operation
    const result = await WasteReport.updateMany(
      { _id: { $in: validIds } },
      { 
        status,
        updatedAt: new Date()
      }
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} reports updated successfully`,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount
    });

  } catch (err) {
    console.error('Error updating report status:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error while updating reports' 
    });
  }
};

// Get reports by location with efficient geospatial query
exports.getReportsByLocation = async (req, res) => {
  try {
    const { lat, lng, radius = 1000, limit = 50 } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const reports = await WasteReport.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      }
    })
    .populate('reporter', 'name email')
    .limit(parseInt(limit))
    .lean();

    res.json({
      success: true,
      data: reports,
      count: reports.length
    });

  } catch (err) {
    console.error('Error fetching reports by location:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching location-based reports' 
    });
  }
};

// Verify report
exports.verifyReport = async (req, res) => {
  try {
    const id = req.params.id;
    const report = await WasteReport.findById(id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    report.status = 'verified';
    await report.save();
    res.json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user-specific reports from database
exports.getUserReports = async (req, res) => {
  try {
    console.log('Fetching user-specific reports from database');
    console.log('User ID:', req.user ? req.user._id : 'No user found');
    
    const { 
      page = 1, 
      limit = 20, 
      status, 
      wasteType,
      startDate,
      endDate
    } = req.query;

    // Build filter object with user-specific filtering
    const filter = {
      reporter: req.user._id  // Filter by authenticated user
    };
    
    if (status) filter.status = status;
    if (wasteType) filter.wasteType = wasteType;
    
    // Date range filtering
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    console.log('Filter being used:', filter);

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Use Promise.all for parallel execution
    const [total, reports] = await Promise.all([
      WasteReport.countDocuments(filter),
      WasteReport.find(filter)
        .populate('reporter', 'name email totalPoints')
        .populate('collection', 'scheduledDate status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean()
    ]);

    console.log(`Found ${total} total reports for user, returning ${reports.length} reports`);
    console.log('Sample report data:', reports.length > 0 ? reports[0] : 'No reports found');

    const totalPages = Math.ceil(total / limitNum);

    const responseData = {
      success: true,
      data: reports,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1
      }
    };

    console.log('Sending response:', JSON.stringify(responseData, null, 2));
    res.json(responseData);

  } catch (err) {
    console.error('Error fetching user reports:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching user reports' 
    });
  }
};

// Test endpoint to check database connectivity and report count
exports.testDatabase = async (req, res) => {
  try {
    console.log('Testing database connectivity...');
    
    // Count total reports in database
    const totalReports = await WasteReport.countDocuments({});
    console.log(`Total reports in database: ${totalReports}`);
    
    // Get a few sample reports
    const sampleReports = await WasteReport.find({})
      .populate('reporter', 'name email')
      .limit(5)
      .lean();
    
    console.log('Sample reports:', sampleReports);
    
    res.json({
      success: true,
      message: 'Database test successful',
      data: {
        totalReports,
        sampleReports,
        databaseConnected: true
      }
    });
    
  } catch (err) {
    console.error('Database test error:', err);
    res.status(500).json({
      success: false,
      message: 'Database test failed',
      error: err.message
    });
  }
};
