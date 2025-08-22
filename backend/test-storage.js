require('dotenv').config();
const mongoose = require('mongoose');
const WasteReport = require('./models/WasteReport');
const User = require('./models/User');

// Connect to database
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eco_track_db';
  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ MongoDB connected for testing');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
};

// Test waste report storage
const testWasteReportStorage = async () => {
  try {
    console.log('\n🧪 Testing Waste Report Storage...\n');

    // Find or create a test user
    let testUser = await User.findOne({ email: 'test@example.com' });
    if (!testUser) {
      testUser = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashedpassword', // In real app, this would be hashed
        totalPoints: 0
      });
      console.log('✅ Created test user:', testUser.name);
    } else {
      console.log('✅ Using existing test user:', testUser.name);
    }

    // Test 1: Create a single waste report
    console.log('\n📝 Test 1: Creating single waste report...');
    const singleReport = await WasteReport.create({
      reporter: testUser._id,
      location: { 
        type: 'Point', 
        coordinates: [-74.0060, 40.7128] // NYC coordinates [lng, lat]
      },
      description: 'Illegal dumping of plastic bottles near Central Park',
      wasteType: 'plastic',
      status: 'pending'
    });
    console.log('✅ Single report created with ID:', singleReport._id);

    // Test 2: Create multiple reports (bulk)
    console.log('\n📦 Test 2: Creating bulk waste reports...');
    const bulkReports = await WasteReport.insertMany([
      {
        reporter: testUser._id,
        location: { type: 'Point', coordinates: [-73.9851, 40.7589] },
        description: 'Overflowing trash bin at Times Square',
        wasteType: 'mixed',
        status: 'pending'
      },
      {
        reporter: testUser._id,
        location: { type: 'Point', coordinates: [-73.9442, 40.8176] },
        description: 'Construction waste left on sidewalk',
        wasteType: 'construction',
        status: 'pending'
      },
      {
        reporter: testUser._id,
        location: { type: 'Point', coordinates: [-74.0059, 40.7484] },
        description: 'Food waste scattered in park',
        wasteType: 'organic',
        status: 'pending'
      }
    ]);
    console.log(`✅ Bulk reports created: ${bulkReports.length} reports`);

    // Test 3: Query reports with geospatial search
    console.log('\n🗺️  Test 3: Testing geospatial queries...');
    const nearbyReports = await WasteReport.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [-74.0060, 40.7128] // Search near NYC
          },
          $maxDistance: 5000 // 5km radius
        }
      }
    }).populate('reporter', 'name email');
    console.log(`✅ Found ${nearbyReports.length} reports within 5km of NYC`);

    // Test 4: Update report status
    console.log('\n🔄 Test 4: Testing status updates...');
    const updateResult = await WasteReport.updateMany(
      { reporter: testUser._id },
      { status: 'verified' }
    );
    console.log(`✅ Updated ${updateResult.modifiedCount} reports to 'verified' status`);

    // Test 5: Get statistics
    console.log('\n📊 Test 5: Getting report statistics...');
    const stats = await WasteReport.aggregate([
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          pendingReports: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          verifiedReports: {
            $sum: { $cond: [{ $eq: ['$status', 'verified'] }, 1, 0] }
          },
          wasteTypes: { $addToSet: '$wasteType' }
        }
      }
    ]);
    console.log('✅ Report Statistics:', stats[0]);

    // Test 6: List all reports
    console.log('\n📋 Test 6: Listing all stored reports...');
    const allReports = await WasteReport.find({})
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);
    
    console.log(`✅ Total reports in database: ${allReports.length}`);
    allReports.forEach((report, index) => {
      console.log(`   ${index + 1}. ${report.description} (${report.wasteType}) - Status: ${report.status}`);
    });

    console.log('\n🎉 All tests completed successfully! Waste reports are being stored properly in the database.');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

// Run the test
const runTest = async () => {
  await connectDB();
  await testWasteReportStorage();
  
  console.log('\n🔚 Test completed. You can now use the API endpoints to store waste reports:');
  console.log('   POST /api/reports/create - Create single report');
  console.log('   POST /api/reports/bulk - Create multiple reports');
  console.log('   GET /api/reports/list - List all reports');
  console.log('   GET /api/reports/location - Get reports by location');
  
  mongoose.connection.close();
};

// Execute if run directly
if (require.main === module) {
  runTest();
}

module.exports = { testWasteReportStorage };
