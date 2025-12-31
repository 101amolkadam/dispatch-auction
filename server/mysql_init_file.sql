CREATE DATABASE dispatch_auction;
USE dispatch_auction;

-- Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('vendor', 'dispatcher') NOT NULL, -- Role Based Security
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Auctions Table
CREATE TABLE auctions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(100) NOT NULL,
    start_price DECIMAL(10, 2) NOT NULL,
    current_price DECIMAL(10, 2) NOT NULL,
    highest_bidder_id INT DEFAULT NULL,
    status ENUM('bidding', 'closed') DEFAULT 'bidding',
    end_time DATETIME NOT NULL, -- Crucial for the 60s timer
    FOREIGN KEY (highest_bidder_id) REFERENCES users(id)
);

-- Bid History (For Dispatchers)
CREATE TABLE bid_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    auction_id INT NOT NULL,
    user_id INT NOT NULL,
    bid_amount DECIMAL(10, 2) NOT NULL,
    bid_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (auction_id) REFERENCES auctions(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

show tables;

select * from auctions;
select * from bid_history;
select * from users;

truncate table auctions;

-- 4. SEED DATA (IMPORTANT: Run this right before demo)
-- Creates an auction that expires in 5 minutes
INSERT INTO auctions (item_name, start_price, current_price, status, end_time) 
VALUES 
('Iphone 15', 700.00, 700.00, 'bidding', DATE_ADD(NOW(), INTERVAL 5 MINUTE)),
('MacBook Pro', 1200.00, 1200.00, 'bidding', DATE_ADD(NOW(), INTERVAL 5 MINUTE));

USE dispatch_auction;

UPDATE auctions 
SET 
    end_time = DATE_ADD(NOW(), INTERVAL 30 MINUTE), 
    status = 'bidding',
    current_price = start_price,  -- Optional: Reset price to start clean
    highest_bidder_id = NULL      -- Optional: Clear previous winners
WHERE id > 0;

UPDATE auctions 
SET 
    end_time = DATE_ADD(NOW(), INTERVAL 10 SECOND), 
    status = 'bidding',
    current_price = start_price,  -- Optional: Reset price to start clean
    highest_bidder_id = NULL      -- Optional: Clear previous winners
WHERE id > 0;