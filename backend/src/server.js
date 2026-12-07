import express from 'express';
import {events, notify, notificationMode} from './notifications.js';
import cors from 'cors';
import dotenv from 'dotenv';
import {fileURLToPath} from 'node:url';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import NodeCache from 'node-cache';
const cache = new NodeCache({stdTTL:60});
let taskRevision = 0;
function invalidateTasks(){taskRevision++;cache.del('tasks');}
import User from './models/User.js';
import Task from './models/Task.js';
dotenv.config({path:fileURLToPath(new URL('../../.env',import.meta.url))});
const app=express(),secret=process.env.JWT_SECRET;
if(!secret||secret.length<32||secret==='replace_with_a_long_random_secret')throw new Error('Configure JWT_SECRET in root .env');
const fail=(status,message,details)=>Object.assign(new Error(message),{status,details});
const wrap=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res,next)).catch(next);
app.use((req,res,next)=>{console.log(new Date().toISOString(),req.method,req.path);next();});
app.use(cors({origin:[process.env.CLIENT_ORIGIN||'http://localhost:5173','http://localhost:4173']}));
app.use(express.json());
const api=express.Router();
const publicUser=({_id,name,email})=>({_id,name,email});
api.post('/auth/register',wrap(async(req,res)=>{
 const {name,email,password}=req.body||{};
 if(typeof name!=='string'||!name.trim()||typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email.trim())||typeof password!=='string'||password.length<6||Buffer.byteLength(password)>72)throw fail(400,'Valid name, email and password of at least 6 characters required (maximum 72 bytes)');
 const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,10)});
 res.status(201).json({user:publicUser(user)});
}));
api.post('/auth/login',wrap(async(req,res)=>{
 const {email,password}=req.body||{};
 if(typeof email!=='string'||typeof password!=='string'||Buffer.byteLength(password)>72)throw fail(400,'Valid email and password required');
 const user=await User.findOne({email:email.trim().toLowerCase()}).select('+passwordHash');
 if(!user||!await bcrypt.compare(password,user.passwordHash))throw fail(401,'Invalid credentials');
 res.json({user:publicUser(user),token:jwt.sign({sub:String(user._id)},secret,{expiresIn:'1h',algorithm:'HS256'})});
}));
const auth=wrap(async(req,res,next)=>{
 const match=/^Bearer (\S+)$/i.exec(req.get('Authorization')||'');
 if(!match)throw fail(401,'Bearer token required');
 let payload;try{payload=jwt.verify(match[1],secret,{algorithms:['HS256']});}catch{throw fail(401,'Invalid or expired token');}
 if(!mongoose.isValidObjectId(payload.sub))throw fail(401,'Invalid token');
 req.user=await User.findById(payload.sub);
 if(!req.user)throw fail(401,'Unknown user');
 next();
});
api.get('/users',auth,wrap(async(req,res)=>res.json(await User.find().select('name email').sort('name'))));
api.use('/tasks',auth);
const populate='name email';
function fields(body){
 if(!body||typeof body!=='object'||Array.isArray(body))throw fail(400,'JSON object required');
 const out={};for(const key of ['title','description','assignedTo','priority','status'])if(Object.hasOwn(body,key)){if(typeof body[key]!=='string')throw fail(400,'Validation failed',{[key]:'Must be a string'});out[key]=body[key];}return out;
}
async function validate(task){await task.validate();if(!await User.exists({_id:task.assignedTo}))throw fail(400,'Validation failed',{assignedTo:'Existing user ID required'});}
async function findTask(id){if(!mongoose.isValidObjectId(id))throw fail(400,'Invalid task ID');const task=await Task.findById(id);if(!task)throw fail(404,'Task not found');return task;}
api.get('/tasks',wrap(async(req,res)=>{
 const hit=cache.get('tasks');
 if(hit!==undefined){res.set('X-Cache','HIT');return res.json(hit);}
 const revision=taskRevision;
 const tasks=await Task.find().populate('assignedTo',populate).sort({createdAt:-1}).lean();
 if(revision===taskRevision)cache.set('tasks',tasks);
 res.set('X-Cache','MISS');res.json(tasks);
}));
api.post('/tasks',wrap(async(req,res)=>{const task=new Task(fields(req.body));await validate(task);await task.save();invalidateTasks();await task.populate('assignedTo',populate);
 const event={title:task.title,assignedUser:task.assignedTo.name,createdAt:task.createdAt,taskId:String(task._id)};
 const mode=notificationMode();
 res.set('X-Notification-Mode',mode);
 res.once('finish',()=>console.log(JSON.stringify({event:'response-finished',taskId:event.taskId,status:res.statusCode,timestamp:new Date().toISOString()})));
 if(mode==='blocking'){events.emit('task-created',event,false);await notify(event);}
 else events.emit('task-created',event,true);
 res.status(201).json(task);}));
api.put('/tasks/:id',wrap(async(req,res)=>{const task=await findTask(req.params.id);task.set(fields(req.body));await validate(task);await task.save();invalidateTasks();await task.populate('assignedTo',populate);res.json(task);}));
api.delete('/tasks/:id',wrap(async(req,res)=>{const task=await findTask(req.params.id);await task.deleteOne();invalidateTasks();res.json({message:'Task deleted'});}));
app.use('/api/v1',api);
app.use((req,res,next)=>next(fail(404,'Endpoint not found')));
app.use((err,req,res,next)=>{
 if(err.name==='ValidationError')return res.status(400).json({success:false,error:{message:'Schema validation failed',details:Object.fromEntries(Object.entries(err.errors).map(([k,v])=>[k,v.message]))}});
 if(err.code===11000)return res.status(409).json({success:false,error:{message:'Email already registered'}});
 if(err.name==='CastError')return res.status(400).json({success:false,error:{message:'Invalid identifier'}});
 const status=err.status||500;if(status>=500)console.error(err);res.status(status).json({success:false,error:{message:status>=500?'Internal server error':err.message,...(err.details?{details:err.details}:{})}});
});
try{await mongoose.connect(process.env.MONGO_URI);await User.init();console.log('MongoDB connected');app.listen(Number(process.env.PORT||5000),()=>console.log('TaskTrack API listening on port '+(process.env.PORT||5000)+'; notification mode: '+notificationMode()));}catch(err){console.error('Database startup failed:',err.message);process.exit(1);}
