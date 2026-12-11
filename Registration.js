const mongoose = require('mongoose');

const regSchema = new mongoose.Schema({
    eventId: String,
    name: String,
    email: String,
    phone: String,
    seatsBooked: Number
});
    module.exports = mongoose.model('Registration', regSchema);