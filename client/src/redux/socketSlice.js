import { createSlice } from '@reduxjs/toolkit';

const socketSlice = createSlice({
    name: 'socket',
    initialState: {
        // Map of auctionId -> { current_price, highest_bidder_id, leaderName }
        liveAuctions: {} 
    },
    reducers: {
        // Called when a socket event arrives OR when user clicks Bid (Optimistic)
        updateAuctionState: (state, action) => {
            const { auctionId, newPrice, highestBidderId, leaderName } = action.payload;
            state.liveAuctions[auctionId] = { 
                current_price: newPrice, 
                highest_bidder_id: highestBidderId,
                leaderName: leaderName
            };
        },
        // Reset state on logout
        clearSocketState: (state) => {
            state.liveAuctions = {};
        }
    }
});

export const { updateAuctionState, clearSocketState } = socketSlice.actions;
export default socketSlice.reducer;