const User = require('../models/User');
const WasteReport = require('../models/WasteReport');
const Collection = require('../models/Collection');

// Utility to compute reports count per user as a map
async function getReportCountsMap() {
  const counts = await WasteReport.aggregate([
    { $group: { _id: '$reporter', count: { $sum: 1 } } }
  ]);
  const map = new Map();
  counts.forEach(c => map.set(String(c._id), c.count));
  return map;
}

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalReports, collectedReports, totalPointsAgg] = await Promise.all([
      User.countDocuments(),
      WasteReport.countDocuments(),
      WasteReport.countDocuments({ status: 'collected' }),
      User.aggregate([{ $group: { _id: null, sum: { $sum: '$totalPoints' } } }])
    ]);
    const totalPoints = totalPointsAgg[0]?.sum || 0;
    res.json({ totalUsers, totalReports, collectedReports, totalPoints });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const reportCounts = await getReportCountsMap();
    const users = await User.find({}, 'name email role totalPoints createdAt').sort({ createdAt: -1 });
    const result = users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      totalPoints: u.totalPoints || 0,
      joinedAt: u.createdAt,
      reportsCount: reportCounts.get(String(u._id)) || 0
    }));
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/admin/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const reports = await WasteReport.find({ reporter: user._id }).sort({ createdAt: -1 });
    res.json({ user, reports });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PATCH /api/admin/users/:id/role
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const allowed = ['user', 'collector', 'admin'];
    if (!allowed.includes(role)) return res.status(400).json({ message: 'Invalid role' });
    const updated = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!updated) return res.status(404).json({ message: 'User not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Delete user's reports and their collections
    const reports = await WasteReport.find({ reporter: userId });
    const reportIds = reports.map(r => r._id);

    await Collection.deleteMany({ report: { $in: reportIds } });
    await WasteReport.deleteMany({ _id: { $in: reportIds } });

    // Finally delete user
    await user.deleteOne();
    res.json({ message: 'User and related data deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/admin/reports
exports.getAllReports = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const skip = (Number(page) - 1) * Number(limit);
    const total = await WasteReport.countDocuments(filter);
    const data = await WasteReport.find(filter)
      .populate('reporter', 'name email totalPoints role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    res.json({ total, page: Number(page), limit: Number(limit), data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PATCH /api/admin/reports/:id/status
exports.updateReportStatus = async (req, res) => {
  try {
    const reportId = req.params.id;
    const { status, notes } = req.body;
    const allowed = ['pending', 'verified', 'collected'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const report = await WasteReport.findById(reportId);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    const prevStatus = report.status;

    if (prevStatus !== 'collected' && status === 'collected') {
      // move to collected -> create collection record and award points
      const coll = await Collection.create({
        report: report._id,
        collector: req.user._id, // admin marking as collected
        notes
      });
      report.collection = coll._id;
      report.status = 'collected';
      await report.save();

      // award points to reporter
      const points = Number(process.env.POINTS_PER_COLLECTION || 10);
      await User.findByIdAndUpdate(report.reporter, { $inc: { totalPoints: points } }, { new: true });

    } else if (prevStatus === 'collected' && status !== 'collected') {
      // reverse collection -> delete collection and remove points
      if (report.collection) {
        await Collection.findByIdAndDelete(report.collection);
        report.collection = null;
      }
      const points = Number(process.env.POINTS_PER_COLLECTION || 10);
      await User.findByIdAndUpdate(report.reporter, { $inc: { totalPoints: -points } });
      report.status = status;
      await report.save();

    } else {
      // simple status transition
      report.status = status;
      await report.save();
    }

    const populated = await WasteReport.findById(report._id).populate('reporter', 'name email totalPoints role');
    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /api/admin/reports/:id
exports.deleteReport = async (req, res) => {
  try {
    const reportId = req.params.id;
    const report = await WasteReport.findById(reportId);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    // If collected, reverse points and delete collection
    if (report.status === 'collected') {
      const points = Number(process.env.POINTS_PER_COLLECTION || 10);
      await User.findByIdAndUpdate(report.reporter, { $inc: { totalPoints: -points } });
      if (report.collection) await Collection.findByIdAndDelete(report.collection);
    }

    await WasteReport.findByIdAndDelete(reportId);
    res.json({ message: 'Report deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
