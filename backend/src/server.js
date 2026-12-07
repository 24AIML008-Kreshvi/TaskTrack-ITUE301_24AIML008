import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import {fileURLToPath} from 'node:url';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {randomUUID} from 'node:crypto';
dotenv.config({path:fileURLToPath(new URL('../../.env',import.meta.url))});
const app=express();
const secret=process.env.JWT_SECRET;
if(!secret||secret.length<32||secret==='replace_with_a_long_random_secret') throw new Error('Set a random JWT_SECRET of at least 32 characters in root .env');
const users=[],tasks=[];
const fail=(status,message,details)=>Object.assign(new Error(message),{status,details});
const wrap=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res,next)).catch(next);
app.use((req,res,next)=>{console.log(new Date().toISOString(),req.method,req.path);next();});
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'}));
app.use(express.json());
const api=express.Router();
const publicUser=({_id,name,email})=>({_id,name,email});
api.post('/auth/register',wrap(async(req,res)=>{
 const {name,email,password}=req.body||{};
 if(typeof name!=='string'||!name.trim()||typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email.trim())||typeof password!=='string'||password.length<6||Buffer.byteLength(password)>72)throw fail(400,'Valid name, email and password of at least 6 characters required (maximum 72 bytes)');
 const normalized=email.trim().toLowerCase();
 if(users.some(u=>u.email===normalized))throw fail(409,'Email already registered');
 const passwordHash=await bcrypt.hash(password,10);
 if(users.some(u=>u.email===normalized))throw fail(409,'Email already registered');
 const user={_id:randomUUID(),name:name.trim(),email:normalized,passwordHash};
 users.push(user);res.status(201).json({user:publicUser(user)});
}));
api.post('/auth/login',wrap(async(req,res)=>{
 const {email,password}=req.body||{};
 if(typeof email!=='string'||typeof password!=='string'||Buffer.byteLength(password)>72)throw fail(400,'Valid email and password required');
 const user=users.find(u=>u.email===email.trim().toLowerCase());
 if(!user||!await bcrypt.compare(password,user.passwordHash))throw fail(401,'Invalid credentials');
 res.json({user:publicUser(user),token:jwt.sign({sub:user._id},secret,{expiresIn:'1h',algorithm:'HS256'})});
}));
function auth(req,res,next){
 const match=/^Bearer (\S+)$/i.exec(req.get('Authorization')||'');
 if(!match)return next(fail(401,'Bearer token required'));
 try{const payload=jwt.verify(match[1],secret,{algorithms:['HS256']});req.user=users.find(u=>u._id===payload.sub);if(!req.user)throw new Error('Unknown user');}catch{return next(fail(401,'Invalid or expired token'));}
 next();
}
api.get('/users',auth,(req,res)=>res.json(users.map(publicUser)));
api.use('/tasks',auth);
function validate(body,existing={}){
 const {title,description='',assignedTo,priority='medium',status='pending'}={...existing,...body};
 if(typeof title!=='string'||!title.trim())throw fail(400,'Validation failed',{title:'Title is required'});
 if(typeof description!=='string')throw fail(400,'Validation failed',{description:'Must be a string'});
 if(!users.some(u=>u._id===assignedTo))throw fail(400,'Validation failed',{assignedTo:'Existing user ID required'});
 if(!['low','medium','high'].includes(priority))throw fail(400,'Validation failed',{priority:'Invalid priority'});
 if(!['pending','in_progress','completed'].includes(status))throw fail(400,'Validation failed',{status:'Invalid status'});
 return {title:title.trim(),description,assignedTo,priority,status};
}
const populate=t=>({...t,assignedTo:publicUser(users.find(u=>u._id===t.assignedTo))});
api.get('/tasks',(req,res)=>res.json(tasks.map(populate)));
api.post('/tasks',(req,res)=>{const task={...validate(req.body),_id:randomUUID(),createdAt:new Date().toISOString()};tasks.push(task);res.status(201).json(populate(task));});
api.put('/tasks/:id',(req,res)=>{const i=tasks.findIndex(t=>t._id===req.params.id);if(i<0)throw fail(404,'Task not found');tasks[i]={...tasks[i],...validate(req.body,tasks[i])};res.json(populate(tasks[i]));});
api.delete('/tasks/:id',(req,res)=>{const i=tasks.findIndex(t=>t._id===req.params.id);if(i<0)throw fail(404,'Task not found');tasks.splice(i,1);res.json({message:'Task deleted'});});
app.use('/api/v1',api);
app.use((req,res,next)=>next(fail(404,'Endpoint not found')));
app.use((err,req,res,next)=>{const status=err.status||500;if(status>=500)console.error(err);res.status(status).json({success:false,error:{message:status>=500?'Internal server error':err.message,...(err.details?{details:err.details}:{})}});});
app.listen(Number(process.env.PORT||5000),()=>console.log('TaskTrack API listening on port '+(process.env.PORT||5000)+' (temporary in-memory storage)'));
