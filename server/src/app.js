const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

app.use(helmet());                                   // safe HTTP headers
app.use(cors({ origin: process.env.CLIENT_URL }));   // only our React app may call the API from a browser
app.use(express.json());                             // lets us read JSON request bodies

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));                            // request logs, quiet during tests
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Any route that did not match above
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

module.exports = app;