const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');
const Admin = require('../controllers/adminController');

// All admin endpoints require admin role
router.use(auth, permit('admin'));

// Dashboard stats
router.get('/stats', Admin.getStats);

// Users
router.get('/users', Admin.getAllUsers);
router.get('/users/:id', Admin.getUserById);
router.patch('/users/:id/role', Admin.updateUserRole);
router.delete('/users/:id', Admin.deleteUser);

// Reports
router.get('/reports', Admin.getAllReports);
router.patch('/reports/:id/status', Admin.updateReportStatus);
router.delete('/reports/:id', Admin.deleteReport);

module.exports = router;
