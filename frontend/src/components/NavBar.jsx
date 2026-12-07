import React from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../AuthContext.jsx';
export default function NavBar(){const {user,logout}=useAuth();return <nav><strong>TaskTrack</strong>{user?<><Link to="/tasks">Tasks</Link><Link to="/dashboard">Dashboard</Link><Link to="/activity">Activity</Link><span>{user.name}</span><button onClick={logout}>Logout</button></>:<><Link to="/login">Login</Link><Link to="/register">Register</Link></>}</nav>}