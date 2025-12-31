import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import io from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux'; // Added useSelector
import { updateAuctionState } from '../redux/socketSlice';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import Leaderboard from '../components/Leaderboard';
import AuctionCard from '../components/AuctionCard';

// Initialize Socket
const socket = io('http://localhost:3001');

const Dashboard = () => {
    const dispatch = useDispatch();
    // Access Redux state to get the "Current Truth" before we mess with it
    const liveAuctions = useSelector((state) => state.socket.liveAuctions);
    
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const userId = parseInt(localStorage.getItem('userId') || '0');

    // 1. Fetch Initial Data
    const { data: auctions = [], isLoading, refetch } = useQuery({
        queryKey: ['auctions'],
        queryFn: async () => {
            const res = await axios.get('http://localhost:3001/api/bid/active', {
                headers: { Authorization: `Bearer ${token}` }
            });
            return res.data;
        },
        enabled: !!token, 
        refetchOnWindowFocus: false 
    });

    // 2. Setup Socket Listeners
    useEffect(() => {
        if (auctions.length > 0) {
            auctions.forEach(auction => {
                socket.emit('join_auction', auction.id);
            });
        }
        const handlePriceUpdate = (data) => {
            dispatch(updateAuctionState(data));
        };
        socket.on('price_update', handlePriceUpdate);
        return () => {
            socket.off('price_update', handlePriceUpdate);
        };
    }, [auctions, dispatch]);

    // 3. Handle Bidding (Robust Rollback)
    const handleBid = async (auctionId, currentPrice) => {
        const bidAmount = parseFloat(currentPrice) + 50;

        // A. SNAPSHOT THE PREVIOUS STATE (The "Backup")
        // We look at Redux first, then fall back to the initial API data
        const currentLiveState = liveAuctions[auctionId];
        const initialData = auctions.find(a => a.id === auctionId);
        
        const previousState = {
            price: currentLiveState ? currentLiveState.current_price : initialData.current_price,
            bidderId: currentLiveState ? currentLiveState.highest_bidder_id : initialData.highest_bidder_id,
            leader: currentLiveState ? currentLiveState.leaderName : "Someone Else"
        };

        // B. OPTIMISTIC UPDATE: Tell Redux "I won" immediately
        dispatch(updateAuctionState({
            auctionId,
            newPrice: bidAmount,
            highestBidderId: userId,
            leaderName: username
        }));

        try {
            // C. Send Request
            await axios.post('http://localhost:3001/api/bid/place', 
                { auctionId, bidAmount },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            toast.success("Bid Placed!");

        } catch (error) {
            console.error("Bid Failed:", error);
            const errorMsg = error.response?.data?.message || "Bid Failed";
            toast.error(errorMsg);

            // D. IMMEDIATE MANUAL ROLLBACK
            // Revert Redux to exactly what it was before we clicked.
            // This works even if we are Offline.
            dispatch(updateAuctionState({
                auctionId,
                newPrice: previousState.price,
                highestBidderId: previousState.bidderId,
                leaderName: previousState.leader // Restores the previous leader name
            }));

            // E. HANDLE RACE CONDITION DATA
            // If the server rejected us because the price changed, it usually sends the NEW price.
            // We can update the UI to show that new price immediately.
            if (error.response?.status === 409 && error.response?.data?.currentPrice) {
                 dispatch(updateAuctionState({
                    auctionId,
                    newPrice: error.response.data.currentPrice,
                    highestBidderId: null, // We don't know who won, but it wasn't us
                    leaderName: "Updating..."
                }));
            }

            // F. Try to Sync (Best Effort)
            // If we are online, this ensures we are 100% consistent. 
            // If offline, the catch block swallows the error so app doesn't crash.
            try { await refetch(); } catch (e) { /* Ignore offline errors */ }
        }
    };

    if (isLoading) return <div className="p-5 text-center">Loading...</div>;

    return (
        <div className="bg-light min-vh-100">
            <Navbar />
            <div className="container pb-5">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3>Active Express Shipments</h3>
                    <button className="btn btn-outline-primary btn-sm" onClick={() => refetch()}>
                        Sync Data
                    </button>
                </div>
                
                <div className="d-none d-md-block">
                    <Leaderboard data={auctions} onBid={handleBid} />
                </div>

                <div className="d-md-none row">
                    {auctions.map(auction => (
                        <div className="col-12 col-sm-6" key={auction.id}>
                            <AuctionCard auction={auction} onBid={handleBid} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;