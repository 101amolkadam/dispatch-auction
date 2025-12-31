import React, { useMemo } from 'react';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import Countdown from './Countdown';
import { useSelector } from 'react-redux';

const Leaderboard = ({ data, onBid }) => {
    // Access Redux store for real-time updates
    const liveAuctions = useSelector((state) => state.socket.liveAuctions);
    const currentUserId = parseInt(localStorage.getItem('userId') || '0');

    // Merge static data with live socket data
    const tableData = useMemo(() => {
        return data.map(auction => {
            const live = liveAuctions[auction.id];
            return {
                ...auction,
                current_price: live ? live.current_price : auction.current_price,
                leaderName: live ? live.leaderName : (auction.highest_bidder_id ? 'Existing Leader' : 'None'),
                highest_bidder_id: live ? live.highest_bidder_id : auction.highest_bidder_id
            };
        });
    }, [data, liveAuctions]);

    const columns = useMemo(() => [
        {
            header: 'Shipment / Item',
            accessorKey: 'item_name',
        },
        {
            header: 'Current Price',
            accessorKey: 'current_price',
            cell: info => <span className="fw-bold">${parseFloat(info.getValue()).toFixed(2)}</span>
        },
        {
            header: 'Highest Bidder',
            accessorKey: 'leaderName',
            cell: info => {
                const row = info.row.original;
                const isMe = row.highest_bidder_id === currentUserId;
                return isMe ? <span className="badge bg-success">YOU</span> : info.getValue();
            }
        },
        {
            header: 'Time Remaining',
            accessorKey: 'end_time',
            cell: info => <Countdown endTime={info.getValue()} />
        },
        {
            header: 'Action',
            id: 'action',
            cell: info => {
                const row = info.row.original;
                const isExpired = new Date(row.end_time) < new Date();
                const isMe = row.highest_bidder_id === currentUserId;
                
                return (
                    <button 
                        className="btn btn-primary btn-sm"
                        disabled={isExpired || isMe}
                        onClick={() => onBid(row.id, row.current_price)}
                    >
                        {isMe ? 'Leading' : 'Bid +$50'}
                    </button>
                )
            }
        }
    ], [currentUserId, onBid]);

    const table = useReactTable({
        data: tableData,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <div className="table-responsive bg-white rounded shadow-sm p-3">
            <table className="table table-hover align-middle">
                <thead className="table-light">
                    {table.getHeaderGroups().map(headerGroup => (
                        <tr key={headerGroup.id}>
                            {headerGroup.headers.map(header => (
                                <th key={header.id}>
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>
                <tbody>
                    {table.getRowModel().rows.map(row => (
                        <tr key={row.id}>
                            {row.getVisibleCells().map(cell => (
                                <td key={cell.id}>
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            {tableData.length === 0 && <div className="text-center p-3">No active auctions found.</div>}
        </div>
    );
};

export default Leaderboard;