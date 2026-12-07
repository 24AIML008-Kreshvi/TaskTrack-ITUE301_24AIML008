import React,{useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../AuthContext.jsx';
export default function AuthPage({register=false}){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const auth=useAuth(),navigate=useNavigate();
 async function submit(e){e.preventDefault();setBusy(true);setError('');try{if(register){await auth.register(name,email,password);navigate('/login');}else{await auth.login(email,password);navigate('/tasks');}}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <form onSubmit={submit}><h1>{register?'Register':'Login'}</h1>{error&&<p role="alert">{error}</p>}{register&&<label>Name<input required value={name} onChange={e=>setName(e.target.value)}/></label>}<label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required minLength={register?6:1} value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy}>{busy?'Please wait…':register?'Register':'Login'}</button><p><Link to={register?'/login':'/register'}>{register?'Already registered? Login':'Create account'}</Link></p></form>;
}