const crypto = require('crypto');

function generateToken() {
  return crypto.randomBytes(16).toString('hex'); // 32 random characters
}

module.exports = generateToken;