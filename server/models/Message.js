const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },

  room: {
    type: String,
    required: true,
    index: true,
  },

  message: {
    type: String,
    required: true,
  },

  color: {
    type: String,
    default: "#25D366",
  },

  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Message", messageSchema);