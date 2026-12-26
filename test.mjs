import {move,view,advance,botChoice} from './app/api/play/engine.js'
import assert from 'node:assert/strict'
let max=0
for(let r=0;r<240;r++){
 let N=3+r%4,s={phase:'wait',p:[{name:'Snow',key:'private'}]}
 for(let j=1;j<N;j++)move(s,0,{op:'bot'})
 move(s,0,{op:'start',spicy:r%8<4,pair:N%2===0&&r%16<8})
 let k=0
 while(s.phase==='play'&&++k<900){
 const v=view(s,0)
 assert(!v.remaining&&!v.memory&&!v.due&&!JSON.stringify(v).includes('private'))
 assert.equal(v.p.filter(p=>p.hand).length,1)
 if(s.until)s.until=1
 if(!advance(s,Date.now()+5000*k)){
 if(s.swap)move(s,0,{op:'swap',id:0})
 else if(s.p[s.turn].bot){assert(s.show.length>=2&&s.until);move(s,0,{op:"step"})}
 else move(s,0,botChoice(v,s.memory))
 }
 }
 if(k>=900)console.log(JSON.stringify(s))
 assert.equal(s.phase,'end')
 const final=view(s,0).remaining;assert.deepEqual(final.hands,s.p.map(x=>x.h));assert.deepEqual(final.centre,s.table);const deck=[...final.hands.flat(),...final.centre.filter(Boolean),...s.p.flatMap(x=>x.win.flatMap(n=>[n,n,n]))];for(let n=1;n<=12;n++)assert.equal(deck.filter(x=>x===n).length,3)
 max=Math.max(k,max)
 assert(move(s,0,{op:'reset'}).p[1].bot)
}
console.log('240 games finished, longest',max)
