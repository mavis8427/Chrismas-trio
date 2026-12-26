import {env} from 'cloudflare:workers'
import {move,view,advance} from './engine'
const send=(x:any)=>Response.json(x,{headers:{'Cache-Control':'no-store'}})
export async function POST(req:Request){
 const db=env.DB!
 const a=await req.json() as any
 let {code,key,op}=a
 if(typeof key!=='string'||!/^[a-f0-9-]{36}$/.test(key))return send({error:'Please reopen the game.'})
 let name=String(a.name||'').trim().slice(0,12),now=Date.now(),expires=now+86400000
 if(op==='create'){
 if(!name)return send({error:'Enter a nickname.'})
 await db.prepare('delete from rooms where expires<?').bind(now).run()
 for(let tries=0;tries<5;tries++){
 code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
 let s:any={phase:'wait',p:[{name,key}]}
 if(a.solo){
  for(let j=0;j<3;j++)move(s,0,{op:'bot'})
  move(s,0,{op:'start',spicy:!!a.spicy,first:0})
 }
 if((await db.prepare('insert or ignore into rooms values(?,?,?,?)').bind(code,JSON.stringify(s),1,expires).run()).meta.changes)return send({...view(s,0),code,v:1})
 }
 }
 if(!/^\d{6}$/.test(code))return send({error:'Enter the six-digit room code.'})
 for(let k=0;k<4;k++){
 let row=await db.prepare('select state,v from rooms where code=? and expires>?').bind(code,now).first<{state:string,v:number}>()
 if(!row)return send({error:'Room not found or expired.',gone:true})
 let s=JSON.parse(row.state),v=row.v,i=s.p.findIndex((x:any)=>x.key===key)
 if(i<0){
 if(op!=='join')return send({error:'Please rejoin the room.',gone:true})
 if(!name||s.phase!=='wait'||s.p.length>=6)return send({error:'Check your nickname. The room may be full or already playing.'})
 if(s.p.some((x:any)=>x.name===name))return send({error:'That nickname is taken. Try another.'})
 i=s.p.push({name,key})-1
 }else if(op==='sync'&&advance(s,now)){ /* save one public step */ }
 else if(op==='sync'||op==='join'||(a.v!==v&&op!=='swap'))return send({...view(s,i),v,code})
 else try{s=move(s,i,a)}catch{return send({error:'Wait for your turn or refresh the game.'})}
 if((await db.prepare('update rooms set state=?,v=v+1,expires=? where code=? and v=?').bind(JSON.stringify(s),expires,code,v).run()).meta.changes)return send({...view(s,i),v:v+1,code})
 }
 return send({error:'The table is updating. Please try again.'})
}
