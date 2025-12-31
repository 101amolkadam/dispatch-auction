const db = require('../config/db');

// 1. Get all active auctions
exports.getActiveAuctions = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM auctions WHERE status = 'bidding' ORDER BY end_time ASC"
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. Place a Bid (The Atomic Transaction)
exports.placeBid = async (req, res) => {
    const { auctionId, bidAmount } = req.body;
    const userId = req.user.id; 

    // Get a dedicated connection for the transaction
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // A. LOCK THE ROW: Prevent Race Conditions
        const [rows] = await connection.execute(
            `SELECT current_price, status, end_time, highest_bidder_id 
             FROM auctions 
             WHERE id = ? 
             FOR UPDATE`, 
            [auctionId]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: "Auction not found" });
        }

        const auction = rows[0];
        const currentTime = new Date();
        const endTime = new Date(auction.end_time);

        // B. VALIDATION LOGIC
        if (auction.status === 'closed' || currentTime > endTime) {
            await connection.rollback();
            return res.status(409).json({ message: "Auction is closed" });
        }

        // Check if bid is higher than current price
        if (parseFloat(bidAmount) <= parseFloat(auction.current_price)) {
            await connection.rollback();
            return res.status(409).json({ 
                message: "Bid too low. Price has updated.",
                currentPrice: auction.current_price 
            });
        }

        // C. UPDATE AUCTION
        await connection.execute(
            `UPDATE auctions 
             SET current_price = ?, highest_bidder_id = ? 
             WHERE id = ?`,
            [bidAmount, userId, auctionId]
        );

        // D. INSERT HISTORY
        await connection.execute(
            `INSERT INTO bid_history (auction_id, user_id, bid_amount) VALUES (?, ?, ?)`,
            [auctionId, userId, bidAmount]
        );

        // E. COMMIT TRANSACTION
        await connection.commit();

        // F. REAL-TIME BROADCAST
        // Emit to everyone in this auction's room
        if (req.io) {
            req.io.to(`auction_${auctionId}`).emit('price_update', {
                auctionId,
                newPrice: bidAmount,
                highestBidderId: userId,
                leaderName: req.user.username // Send name to update UI leaderboard
            });
        }

        res.json({ success: true, newPrice: bidAmount });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error("Bid Error:", error);
        res.status(500).json({ error: "Transaction failed" });
    } finally {
        if (connection) connection.release();
    }
};

// 3. Get History (For Dispatchers)
exports.getBidHistory = async (req, res) => {
    // Only Dispatchers allow (Optional Check)
    // if(req.user.role !== 'dispatcher') return res.status(403).json(...)

    try {
        const { auctionId } = req.params;
        const [rows] = await db.execute(`
            SELECT h.bid_amount, h.bid_time, u.username 
            FROM bid_history h
            JOIN users u ON h.user_id = u.id
            WHERE h.auction_id = ?
            ORDER BY h.bid_time DESC
        `, [auctionId]);
        
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};