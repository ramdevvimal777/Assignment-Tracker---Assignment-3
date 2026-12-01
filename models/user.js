const mongoose = require('mongoose');

// Keep provider accounts separate, even if their display names match.
const userSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  provider: { type: String, enum: ['google', 'github'], required: true },
  displayName: { type: String, required: true }
});

module.exports = mongoose.model('User', userSchema);
