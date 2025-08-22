const WasteReport = require('../models/WasteReport');
const mongoose = require('mongoose');

class ReportService {
  
  // Efficient aggregation for report statistics
  static async getReportStats(userId = null, dateRange = null) {
    try {
      const matchStage = {};
      if (userId) matchStage.reporter = new mongoose.Types.ObjectId(userId);
      if (dateRange) {
        matchStage.createdAt = {
          $gte: new Date(dateRange.start),
          $lte: new Date(dateRange.end)
        };
      }

      const pipeline = [
        { $match: matchStage },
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
            collectedReports: {
              $sum: { $cond: [{ $eq: ['$status', 'collected'] }, 1, 0] }
            },
            wasteTypes: { $addToSet: '$wasteType' }
          }
        },
        {
          $project: {
            _id: 0,
            totalReports: 1,
            pendingReports: 1,
            verifiedReports: 1,
            collectedReports: 1,
            wasteTypesCount: { $size: '$wasteTypes' },
            completionRate: {
              $multiply: [
                { $divide: ['$collectedReports', '$totalReports'] },
                100
              ]
            }
          }
        }
      ];

      const result = await WasteReport.aggregate(pipeline);
      return result[0] || {
        totalReports: 0,
        pendingReports: 0,
        verifiedReports: 0,
        collectedReports: 0,
        wasteTypesCount: 0,
        completionRate: 0
      };
    } catch (error) {
      throw new Error(`Error getting report stats: ${error.message}`);
    }
  }

  // Efficient geospatial clustering for map visualization
  static async getReportClusters(bounds, zoom = 10) {
    try {
      const { north, south, east, west } = bounds;
      
      // Adjust cluster size based on zoom level
      const clusterSize = Math.max(0.001, 0.1 / Math.pow(2, zoom - 10));

      const pipeline = [
        {
          $match: {
            location: {
              $geoWithin: {
                $box: [
                  [west, south],  // bottom-left
                  [east, north]   // top-right
                ]
              }
            }
          }
        },
        {
          $group: {
            _id: {
              lat: {
                $multiply: [
                  { $round: { $divide: [{ $arrayElemAt: ['$location.coordinates', 1] }, clusterSize] } },
                  clusterSize
                ]
              },
              lng: {
                $multiply: [
                  { $round: { $divide: [{ $arrayElemAt: ['$location.coordinates', 0] }, clusterSize] } },
                  clusterSize
                ]
              }
            },
            count: { $sum: 1 },
            reports: { $push: '$$ROOT' },
            statuses: { $push: '$status' },
            wasteTypes: { $push: '$wasteType' }
          }
        },
        {
          $project: {
            _id: 0,
            location: { lat: '$_id.lat', lng: '$_id.lng' },
            count: 1,
            reports: { $slice: ['$reports', 5] }, // Limit to 5 reports per cluster
            statusBreakdown: {
              pending: {
                $size: {
                  $filter: {
                    input: '$statuses',
                    cond: { $eq: ['$$this', 'pending'] }
                  }
                }
              },
              verified: {
                $size: {
                  $filter: {
                    input: '$statuses',
                    cond: { $eq: ['$$this', 'verified'] }
                  }
                }
              },
              collected: {
                $size: {
                  $filter: {
                    input: '$statuses',
                    cond: { $eq: ['$$this', 'collected'] }
                  }
                }
              }
            },
            wasteTypes: { $setUnion: ['$wasteTypes', []] }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 1000 } // Prevent too many clusters
      ];

      return await WasteReport.aggregate(pipeline);
    } catch (error) {
      throw new Error(`Error getting report clusters: ${error.message}`);
    }
  }

  // Batch operations with transaction support
  static async batchUpdateReports(operations) {
    const session = await mongoose.startSession();
    
    try {
      await session.withTransaction(async () => {
        for (const operation of operations) {
          switch (operation.type) {
            case 'updateStatus':
              await WasteReport.updateMany(
                { _id: { $in: operation.reportIds } },
                { status: operation.status, updatedAt: new Date() },
                { session }
              );
              break;
            
            case 'assignCollection':
              await WasteReport.updateMany(
                { _id: { $in: operation.reportIds } },
                { collection: operation.collectionId, updatedAt: new Date() },
                { session }
              );
              break;
            
            case 'delete':
              await WasteReport.deleteMany(
                { _id: { $in: operation.reportIds } },
                { session }
              );
              break;
          }
        }
      });

      return { success: true, message: 'Batch operations completed successfully' };
    } catch (error) {
      throw new Error(`Batch operation failed: ${error.message}`);
    } finally {
      await session.endSession();
    }
  }

  // Efficient duplicate detection
  static async findDuplicateReports(lat, lng, radius = 50, timeWindow = 3600000) { // 1 hour
    try {
      const oneHourAgo = new Date(Date.now() - timeWindow);
      
      const duplicates = await WasteReport.find({
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            $maxDistance: radius
          }
        },
        createdAt: { $gte: oneHourAgo }
      })
      .populate('reporter', 'name email')
      .lean();

      return duplicates;
    } catch (error) {
      throw new Error(`Error finding duplicates: ${error.message}`);
    }
  }

  // Optimized search with text indexing
  static async searchReports(query, filters = {}) {
    try {
      const searchStage = {
        $match: {
          $and: [
            {
              $or: [
                { description: { $regex: query, $options: 'i' } },
                { wasteType: { $regex: query, $options: 'i' } }
              ]
            },
            filters
          ]
        }
      };

      const pipeline = [
        searchStage,
        {
          $lookup: {
            from: 'users',
            localField: 'reporter',
            foreignField: '_id',
            as: 'reporter',
            pipeline: [{ $project: { name: 1, email: 1, totalPoints: 1 } }]
          }
        },
        { $unwind: '$reporter' },
        { $sort: { createdAt: -1 } },
        { $limit: 100 }
      ];

      return await WasteReport.aggregate(pipeline);
    } catch (error) {
      throw new Error(`Error searching reports: ${error.message}`);
    }
  }

  // Performance monitoring
  static async getPerformanceMetrics() {
    try {
      const [
        totalReports,
        avgResponseTime,
        indexStats
      ] = await Promise.all([
        WasteReport.countDocuments(),
        this.measureQueryPerformance(),
        WasteReport.collection.getIndexes()
      ]);

      return {
        totalReports,
        avgResponseTime,
        indexesCount: Object.keys(indexStats).length,
        indexes: Object.keys(indexStats)
      };
    } catch (error) {
      throw new Error(`Error getting performance metrics: ${error.message}`);
    }
  }

  static async measureQueryPerformance() {
    const start = Date.now();
    await WasteReport.findOne().lean();
    return Date.now() - start;
  }
}

module.exports = ReportService;
