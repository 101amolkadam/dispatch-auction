const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const bidRoutes = require('./routes/bidRoutes');

const app = express();
const server = http.createServer(app);

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: "*", // In production, replace with frontend URL (e.g., http://localhost:5173)
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Inject Socket IO into the request object
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/bid', bidRoutes);

// Socket Connection Logic
io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    // Client joins a specific auction room to listen for updates
    socket.on('join_auction', (auctionId) => {
        socket.join(`auction_${auctionId}`);
        console.log(`Socket ${socket.id} joined auction_${auctionId}`);
    });

    socket.on('disconnect', () => {
        console.log('User Disconnected', socket.id);
    });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
    console.log(`Engine running on port ${PORT}`);
});