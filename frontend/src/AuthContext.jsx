import React,{createContext,useContext,useState} from 'react';
export const AuthContext=createContext(null);
export const useAuth=()=>useContext(AuthContext);
// Temporary UI demo only. Replaced by JWT API in the authentication phase.
export function AuthProvider({children}){
 const [user,setUser]=useState(null);
 const [token,setToken]=useState(null);
 function login(email){setUser({name:email.split('@')[0],email});setToken('demo-only');}
 function logout(){setUser(null);setToken(null);}
 return <AuthContext.Provider value={{user,token,login,logout}}>{children}</AuthContext.Provider>;
}