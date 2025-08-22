require('dotenv').config();
//import reportRoutes from "./routes/reportRoutes.js";

const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const reportRoutes = require('./routes/reports');
const collectionRoutes = require('./routes/collectionRoutes');
// add near other routes at the top
const adminRoutes = require('./routes/adminRoutes');


const app = express();
const PORT = process.env.PORT || 4000;

// connect DB
connectDB();

// middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json()); // parse application/json
app.use(express.urlencoded({ extended: true })); // parse form-data without files


// static uploads
const uploadDir = process.env.UPLOAD_DIR || 'uploads';
app.use('/uploads', express.static(path.join(__dirname, uploadDir)));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/admin', adminRoutes);



// default 404
app.use((req, res, next) => res.status(404).json({ message: 'Not Found' }));

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server Error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
