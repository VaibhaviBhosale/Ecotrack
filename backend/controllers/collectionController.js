const Collection = require('../models/Collection');
const WasteReport = require('../models/WasteReport');
const User = require('../models/User');

exports.collectReport = async (req, res) => {
  try {
    const { reportId, notes } = req.body;
    if (!reportId) return res.status(400).json({ message: 'reportId required' });

    const report = await WasteReport.findById(reportId);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    // create collection
    const coll = new Collection({ report: report._id, collector: req.user._id, notes });
    await coll.save();

    // update report
    report.status = 'collected';
    report.collection = coll._id;
    await report.save();

    // award points to reporter
    const reporter = await User.findById(report.reporter);
    const points = Number(process.env.POINTS_PER_COLLECTION || 10);
    if (reporter) {
      reporter.totalPoints = (reporter.totalPoints || 0) + points;
      await reporter.save();
    }

    res.json({ collection: coll, updatedReport: report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
