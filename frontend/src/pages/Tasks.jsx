import React,{useEffect,useState} from 'react';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';
import StatusFilter from '../components/StatusFilter.jsx';
import {useAuth} from '../AuthContext.jsx';
import {api} from '../api.js';
export default function Tasks(){
 const {token,logout}=useAuth(),[tasks,setTasks]=useState([]),[users,setUsers]=useState([]),[filter,setFilter]=useState('all'),[show,setShow]=useState(false),[editing,setEditing]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('');
 function report(e){if(e.status===401){logout();return;}setError(e.message+(e.details?' — '+Object.values(e.details).join(', '):''));}
 useEffect(()=>{let active=true;setLoading(true);Promise.all([api('/tasks',{token}),api('/users',{token})]).then(([t,u])=>{if(active){setTasks(t);setUsers(u);}}).catch(e=>{if(active)report(e);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[token]);
 function close(){setShow(false);setEditing(null);}
 async function write(path,method,body,message,after){setBusy(true);setError('');setSuccess('');try{await api(path,{token,method,body});if(after)after();setTasks(await api('/tasks',{token}));setSuccess(message);}catch(e){report(e);}finally{setBusy(false);}}
 function save(body){return write(editing?'/tasks/'+editing._id:'/tasks',editing?'PUT':'POST',body,editing?'Task updated':'Task created',close);}
 return <><h1>Team tasks</h1>{loading&&<p>Loading tasks…</p>}{error&&<p role="alert">{error}</p>}{success&&<p role="status">{success}</p>}<button disabled={loading||busy} onClick={()=>{setEditing(null);setShow(!show)}}>{show?'Hide form':'New task'}</button>{show&&<TaskForm key={editing?._id||'new'} initial={editing} users={users} onSave={save} onCancel={close} busy={busy}/>}<StatusFilter value={filter} onChange={setFilter}/>{!loading&&!error&&<p>{tasks.length} tasks loaded.</p>}<section className="tasks">{tasks.filter(t=>filter==='all'||t.status===filter).map(t=><TaskCard key={t._id} task={t} busy={busy} onComplete={id=>write('/tasks/'+id,'PUT',{status:'completed'},'Task completed')} onEdit={x=>{setEditing(x);setShow(true)}} onDelete={id=>{if(confirm('Delete this task?'))write('/tasks/'+id,'DELETE',undefined,'Task deleted');}}/>)}</section></>;
}