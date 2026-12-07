import React,{Suspense} from 'react';
import {Routes,Route,Navigate} from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import {useAuth} from './AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Tasks from './pages/Tasks.jsx';
import Dashboard from './page-mode/dashboard';
import Activity from './page-mode/activity';
function Protected({children}){return useAuth().token?children:<Navigate to="/login" replace/>;}
export default function App(){return <><NavBar/><main><Suspense fallback={<p role="status">Loading page…</p>}><Routes><Route path="/login" element={<AuthPage key="login"/>}/><Route path="/register" element={<AuthPage key="register" register/>}/>{[['tasks',<Tasks/>],['dashboard',<Dashboard/>],['activity',<Activity/>]].map(([path,page])=><Route key={path} path={'/'+path} element={<Protected>{page}</Protected>}/>)}<Route path="*" element={<Navigate to="/tasks" replace/>}/></Routes></Suspense></main></>}