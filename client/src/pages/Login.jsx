import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({ username: '', password: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
        
        try {
            const res = await axios.post(`http://localhost:3001${endpoint}`, formData);
            
            if (isRegister) {
                toast.success("Registered! Now login.");
                setIsRegister(false);
            } else {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('username', res.data.username);
                localStorage.setItem('userId', res.data.id);
                toast.success("Welcome back!");
                navigate('/');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Error occurred");
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center vh-100 bg-light">
            <div className="card p-4 shadow" style={{ maxWidth: '400px', width: '100%' }}>
                <h3 className="text-center mb-4">{isRegister ? 'Vendor Register' : 'Vendor Login'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label>Username</label>
                        <input 
                            className="form-control"
                            value={formData.username}
                            onChange={e => setFormData({...formData, username: e.target.value})}
                            required 
                        />
                    </div>
                    <div className="mb-3">
                        <label>Password</label>
                        <input 
                            type="password" 
                            className="form-control"
                            value={formData.password}
                            onChange={e => setFormData({...formData, password: e.target.value})}
                            required 
                        />
                    </div>
                    <button className="btn btn-primary w-100">{isRegister ? 'Sign Up' : 'Log In'}</button>
                </form>
                <button 
                    className="btn btn-link w-100 mt-2" 
                    onClick={() => setIsRegister(!isRegister)}
                >
                    {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
                </button>
            </div>
        </div>
    );
};

export default Login;