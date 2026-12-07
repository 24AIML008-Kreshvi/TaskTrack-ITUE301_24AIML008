const base=import.meta.env.VITE_API_URL||'http://localhost:5000/api/v1';
export async function api(path,{token,method='GET',body}={}){
 const response=await fetch(base+path,{method,headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const data=await response.json();
 if(!response.ok){const error=new Error(data.error?.message||'Request failed');error.status=response.status;error.details=data.error?.details;throw error;}return data;
}