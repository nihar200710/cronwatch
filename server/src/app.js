const errorHandler = require('./middleware/errorHandler');
const jobRoutes = require('./routes/jobRoutes');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const pingRoutes = require('./routes/pingRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();
app.set('trust proxy', 1); 

app.use(helmet());                                   // safe HTTP headers
app.use(cors({ origin: process.env.CLIENT_URL }));   // only our React app may call the API from a browser
app.use(express.json());                             // lets us read JSON request bodies

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));                            // request logs, quiet during tests
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

const asyncHandler = require('./utils/asyncHandler');
const ApiError = require('./utils/ApiError');

app.get('/api/boom', asyncHandler(async () => { throw new ApiError(418, 'Test error', ['a', 'b']); }));
app.get('/api/crash', asyncHandler(async () => { throw new Error('secret internal detail'); }));
// Any route that did not match above

app.use('/api/jobs', jobRoutes);
app.use('/api/ping', pingRoutes);
app.use('/api/stats', statsRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});
app.use(errorHandler);
module.exports = app;