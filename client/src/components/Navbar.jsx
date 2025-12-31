import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { clearSocketState } from '../redux/socketSlice';

const Navbar = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const username = localStorage.getItem('username');

    const handleLogout = () => {
        localStorage.clear();
        dispatch(clearSocketState());
        navigate('/login');
    };

    return (
        <nav className="navbar navbar-dark bg-dark px-4 mb-4">
            <span className="navbar-brand mb-0 h1">High-Velocity Dispatch</span>
            <div className="d-flex align-items-center gap-3">
                <span className="text-light">Hello, {username}</span>
                <button onClick={handleLogout} className="btn btn-outline-danger btn-sm">Logout</button>
            </div>
        </nav>
    );
};

export default Navbar;