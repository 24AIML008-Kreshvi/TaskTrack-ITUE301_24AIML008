import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig(({mode})=>{
 const variant=mode==='eager'?'eager':'lazy';
 return {resolve:{alias:[
 {find:'./page-mode/dashboard',replacement:fileURLToPath(new URL('./src/page-mode/dashboard.'+variant+'.jsx',import.meta.url))},
 {find:'./page-mode/activity',replacement:fileURLToPath(new URL('./src/page-mode/activity.'+variant+'.jsx',import.meta.url))}
 ]},build:{outDir:'dist-'+variant},preview:{port:4173,strictPort:true}};
});