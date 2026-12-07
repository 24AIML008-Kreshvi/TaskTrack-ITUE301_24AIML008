import {EventEmitter} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
export const events=new EventEmitter();
export const notificationMode=()=>process.env.NOTIFICATION_MODE==='blocking'?'blocking':'async';
export async function notify(event){
 await delay(2000);
 console.log(JSON.stringify({event:'notification-finished',...event,timestamp:new Date().toISOString()}));
}
events.on('task-created',(event,schedule=true)=>{
 console.log(JSON.stringify({event:'task-created',...event}));
 if(schedule)setImmediate(()=>{notify(event).catch(err=>console.error('Notification failed',err));});
});
