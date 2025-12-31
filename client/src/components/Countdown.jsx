import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';

const Countdown = ({ endTime, onExpire }) => {
    const [timeLeft, setTimeLeft] = useState(0);

    useEffect(() => {
        const calculateTime = () => {
            const now = dayjs();
            const end = dayjs(endTime);
            const diff = end.diff(now); // difference in milliseconds

            if (diff <= 0) {
                setTimeLeft(0);
                if (onExpire) onExpire();
            } else {
                setTimeLeft(diff);
            }
        };

        calculateTime();
        // Update every 100ms for smooth countdown
        const timer = setInterval(calculateTime, 100);

        return () => clearInterval(timer);
    }, [endTime]);

    // Visual Urgency Logic
    const seconds = Math.floor(timeLeft / 1000);
    const isUrgent = seconds < 10 && seconds > 0;
    const isClosed = timeLeft <= 0;

    const style = {
        color: isUrgent ? '#dc3545' : isClosed ? '#6c757d' : '#198754',
        fontWeight: isUrgent ? '900' : 'bold',
        fontSize: '1.2rem',
        animation: isUrgent ? 'pulse 1s infinite' : 'none'
    };

    return (
        <span style={style}>
            {isClosed ? "CLOSED" : `${(timeLeft / 1000).toFixed(1)}s`}
            {isUrgent && " 🔥"}
        </span>
    );
};

export default Countdown;