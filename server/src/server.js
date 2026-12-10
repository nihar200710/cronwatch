require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { startChecker } = require('./services/checker');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB(process.env.MONGO_URI);
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    startChecker();
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();