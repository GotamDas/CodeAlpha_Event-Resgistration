const express = require('express');
const cors = require('cors');

require('dotenv').config();
const connectDB = require('./config/database');
const Event = require('./models/Event');
const Registration = require('./models/Registration');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from the 'public' directory
connectDB(); // Connect to MongoDB
// 1. Saare Events dekhna
app.get('/api/events', async (req, res) => {
    const events = await Event.find();
    res.json(events);
});
app.get('/api/events/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });
        res.json(event);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});
// 2. Naya Event create karna
app.post('/api/events', async (req, res) => {
    const event = await Event.create(req.body);
    res.json(event);
});
// 3 Resgister karna
// 3. Register karna - FINAL FIX
app.post('/api/register', async (req, res) => {
    try {
        const { eventId, name, email, phone, seatsBooked } = req.body;
        
        const numSeats = Number(seatsBooked) || 1;

        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        if (event.seats < numSeats) {
            return res.status(400).json({ message: "Seats are full" });
        }

        event.seats = event.seats - numSeats;
        await event.save();

        const reg = await Registration.create({ eventId, name, email, phone, seatsBooked: numSeats });
        res.json({ message: "Registration successful", reg });

    } catch (err) {
        console.log("REGISTER ERROR:", err.message);
        if (err.code === 11000) {
            return res.status(400).json({ message: "This email is already registered!!" });
        }
        res.status(400).json({ message: "Registration failed: " + err.message });
    }
});

// 4. Event ke liye registration dekhna
app.get('/api/registrations', async (req, res) => {
    const regs = await Registration.find();
    res.json(regs);
});
// 5. Registration delete karna
app.delete('/api/events/:id', async (req, res) => {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted" });
});
app.delete('/api/registrations/:id', async (req, res) => {
    await Registration.findByIdAndDelete(req.params.id);
    res.json({ message: "Registration Cancelled" });
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));