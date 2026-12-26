import {advance, move, view} from './api/play/engine.js'
const slot='christmas-trio.solo'
export function localPlay(op,data,player) {
 let s=JSON.parse(sessionStorage.getItem(slot)||'null')
 if(op==='create'){
  s={phase:'wait',p:[{name:player}],v:0}
  for(let i=0;i<3;i++)move(s,0,{op:'bot'})
  move(s,0,{op:'start',spicy:data.spicy,first:0})
 }else if(!s)return {gone:true,error:'Please reopen the game.'}
 else if(op==='sync'){
  if(!advance(s,Date.now()))return {...view(s,0),code:'solo'}
 }else if(op==='reset'){
  const v=s.v
  s={phase:'wait',p:s.p.map(({name,bot})=>({name,bot})),v}
  move(s,0,{op:'start',spicy:JSON.parse(sessionStorage.getItem(slot)).spicy,first:0})
 }else move(s,0,{op,...data})
 s.v++
 sessionStorage.setItem(slot,JSON.stringify(s))
 return {...view(s,0),code:'solo'}
}
