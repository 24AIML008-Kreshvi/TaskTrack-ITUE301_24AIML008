import React,{createContext,useContext,useState} from 'react';
import {api} from './api.js';
export const AuthContext=createContext(null);
export const useAuth=()=>useContext(AuthContext);
export function AuthProvider({children}){
 const [session,setSession]=useState(()=>{try{return JSON.parse(sessionStorage.getItem('tasktrack-session'))||null;}catch{return null;}});
 async function login(email,password){const data=await api('/auth/login',{method:'POST',body:{email,password}});sessionStorage.setItem('tasktrack-session',JSON.stringify(data));setSession(data);}
 async function register(name,email,password){return api('/auth/register',{method:'POST',body:{name,email,password}});}
 function logout(){sessionStorage.removeItem('tasktrack-session');setSession(null);}
 return <AuthContext.Provider value={{user:session?.user,token:session?.token,login,register,logout}}>{children}</AuthContext.Provider>;
}