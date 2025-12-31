import React from 'react';
import { useSelector } from 'react-redux';
import Countdown from './Countdown';

const AuctionCard = ({ auction, onBid }) => {
    // 1. Get Live Data from Redux
    const liveData = useSelector((state) => state.socket.liveAuctions[auction.id]);
    
    // 2. Merge Initial DB Data with Real-time Socket Data
    const currentPrice = liveData ? liveData.current_price : auction.current_price;
    const highestBidderId = liveData ? liveData.highest_bidder_id : auction.highest_bidder_id;
    const currentUserId = parseInt(localStorage.getItem('userId') || '0');

    // 3. Derived State
    const isMe = highestBidderId === currentUserId;
    const isExpired = new Date(auction.end_time) < new Date();
    const minNextBid = parseFloat(currentPrice) + 50;

    return (
        <div className={`card mb-4 shadow-sm ${isMe ? 'border-success' : ''}`}>
            <div className="card-header d-flex justify-content-between align-items-center">
                <small className="text-muted">ID: #{auction.id}</small>
                <Countdown endTime={auction.end_time} />
            </div>
            <div className="card-body text-center">
                <h5 className="card-title text-truncate" title={auction.item_name}>
                    {auction.item_name}
                </h5>
                
                <div className="my-3">
                    <span className="text-muted d-block">Current High Bid</span>
                    <h2 className={isMe ? 'text-success' : 'text-primary'}>
                        ${parseFloat(currentPrice).toFixed(2)}
                    </h2>
                    {isMe && <span className="badge bg-success">You are winning!</span>}
                    {!isMe && highestBidderId && <span className="badge bg-secondary">Outbid</span>}
                </div>

                <button 
                    className={`btn w-100 ${isMe ? 'btn-secondary' : 'btn-primary'}`}
                    disabled={isMe || isExpired}
                    onClick={() => onBid(auction.id, currentPrice)}
                >
                    {isExpired 
                        ? "Auction Closed" 
                        : isMe 
                            ? "You are leading" 
                            : `Bid $${minNextBid.toFixed(2)}`
                    }
                </button>
            </div>
            <div className="card-footer text-muted text-center" style={{fontSize: '0.8rem'}}>
                Ends: {new Date(auction.end_time).toLocaleTimeString()}
            </div>
        </div>
    );
};

export default AuctionCard;