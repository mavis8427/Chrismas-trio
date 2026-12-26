const check=b=>{if(!b)throw Error('这一步已失效，请刷新牌局')}
const sort=h=>h.sort((a,b)=>a-b)
export const team=(s,i)=>s.pair?i%(s.p.length/2):i
function exchange(s,except){
 s.swap=s.p.map((p,i)=>team(s,i)===except||!p.h.length||!s.p[(i+s.p.length/2)%s.p.length].h.length?-1:null)
 if(!s.swap.includes(null))s.swap=null
}
export function move(s,i,a){
 const {p,table:t,show:r}=s,N=p.length
 if(a.op==='reset'){check(i===0);return {p:p.map(({name,key,bot})=>({name,key,bot})),phase:'wait'}}
 if(a.op==='bot'){
  check(!i&&s.phase==='wait'&&N<6)
  let k=1
  while(p.some(x=>x.name==='Bot '+k))k++
  p.push({name:'Bot '+k,bot:true})
  return s
 }
 if(a.op==='remove'){check(!i&&s.phase==='wait'&&a.id>0&&p[a.id]);p.splice(a.id,1);return s}
 if(a.op==='start'){
 check(!i&&s.phase==='wait'&&N>=3&&(!a.pair||N%2===0))
 const deck=Array.from({length:36},(_,k)=>1+k%12)
 for(let j=35;j;j--){let k=Math.floor(Math.random()*(j+1));[deck[k],deck[j]]=[deck[j],deck[k]]}
 p.forEach(x=>{x.h=sort(deck.splice(0,a.pair?36/N:[0,0,0,9,7,6,5][N]));x.win=[]})
 Object.assign(s,{phase:'play',show:[],table:deck,turn:p[a.first]?Number(a.first):0,spicy:!!a.spicy,pair:!!a.pair})
 if(s.pair)exchange(s,-1)
 return s
 }
 check(s.phase==='play')
 if(s.swap){
 let k=a.id
 check(a.op==='swap'&&s.swap[i]===null&&Number.isInteger(k)&&(k===-1||p[i].h[k]))
 s.swap[i]=k
 if(!s.swap.includes(null)){
 for(let j=0;j<N/2;j++){
 let z=j+N/2,l=s.swap[j],m=s.swap[z],u=p[j].h,v=p[z].h
 if(l>=0&&m>=0){[u[l],v[m]]=[v[m],u[l]];sort(u);sort(v)}
 }
 s.swap=null;s.memory={}
 }
 return s
 }
 const botTurn=p[s.turn].bot
 if(a.op==='step'){
  check(i===0&&botTurn&&s.until)
  s.due=Date.now()+850
 }
 if(s.until){
 check(botTurn?a.op==='step':a.op==='settle'&&Date.now()>=s.until)
 let n=r[0].n,ok=r.length===3&&r.every(x=>x.n===n)
 if(p.some(x=>x.bot))remember(s,ok)
 if(ok){
 let g=team(s,s.turn),w=p[g].win
 w.push(n)
 if(n===7||(s.spicy?w.some(k=>k+n===7||Math.abs(k-n)===7):w.length>=3)){s.phase='end';s.winner=g}
 else if(s.pair)exchange(s,g)
 }else for(let x of r){if(x.src===-1)t[x.id]=x.n;else{p[x.src].h.push(x.n);sort(p[x.src].h)}}
 s.last={who:s.turn,n:ok?n:null}
 s.turn=(s.turn+1)%N;s.show=[];s.until=0;return s
 }
 check(a.op==='flip'&&i===s.turn&&Number.isInteger(a.src))
 let n
 if(a.src===-1){check(Number.isInteger(a.id)&&t[a.id]);n=t[a.id];t[a.id]=null}
 else {let h=p[a.src]?.h;check(h?.length);n=a.high?h.pop():h.shift()}
 r.push({src:a.src,id:a.src===-1?a.id:null,high:!!a.high,n})
 if(r.length===3||n!==r[0].n)s.until=Date.now()+3700
 return s
}
export function view(s,i){
 const {p,table,swap,memory,due,...rest}=s
 return {...rest,...(s.phase==='end'?{remaining:{centre:table,hands:p.map(x=>x.h)}}:{}),me:i,swap:swap?swap[i]===null?'choose':'wait':null,table:table?.map(Boolean),p:p.map((x,j)=>({name:x.name,bot:!!x.bot,count:x.h?.length,win:p[team(s,j)].win,hand:j===i?x.h:undefined}))}
}

// Remember only public reveals, indexed by table position or hand edge.
function remember(s,won){
 const memory=s.memory??={}
 for(const x of [...s.show].reverse()){
  if(x.src===-1){
   if(won)delete memory['t'+x.id]
   else memory['t'+x.id]=x.n
  }else if(won){
   delete memory['l'+x.src];delete memory['h'+x.src]
  }else memory[(x.high?'h':'l')+x.src]=x.n
 }
}
export function botChoice(v,memory={}){
 const options=[]
 v.table.forEach((back,id)=>{if(back)options.push({src:-1,id,n:memory['t'+id]})})
 v.p.forEach(({hand,count},src)=>{
  if(!count)return
  for(const high of [false,true]){
   if(count===1&&high)continue
   const known=high?'h':'l'
   const used=v.show.some(x=>x.src===src&&x.high===high)
   const n=hand?hand[high?count-1:0]:used?undefined:memory[known+src]??(count===1?memory[(high?'l':'h')+src]:undefined)
   options.push({src,high,n})
  }
 })
 const target=v.show[0]?.n
 const wins=v.p[v.me].win
 function score(x){
  if(target)return x.n===target?100:x.n?0:10
  if(!x.n)return 3
  const matches=options.filter(y=>y.n===x.n).length
  const linked=v.spicy&&wins.some(k=>k+x.n===7||Math.abs(k-x.n)===7)
  return (matches>=3?100:matches===2?10:1)+(x.n===7||linked?1:0)
 }
 const explore=!target&&Math.random()<.34
 const scored=options.map(x=>({...x,score:(explore?0:score(x))+Math.random()}))
 const {src,id,high}=scored.sort((a,b)=>b.score-a.score)[0]
 return {op:'flip',src,id,high}
}
export function advance(s,now){
 if(s.phase!=='play')return false
 // Polling can start a bot turn, but only the host can dismiss the completed turn.
 if(s.p[s.turn].bot&&s.until)return false
 if(s.until){
  if(now<s.until)return false
  move(s,0,{op:'settle'})
 }else if(s.swap){
  const j=s.p.findIndex((x,k)=>x.bot&&s.swap[k]===null)
  if(j<0)return false
  move(s,j,{op:'swap',id:0})
 }else{
  if(!s.p[s.turn].bot||now<(s.due||0))return false
  move(s,s.turn,botChoice(view(s,s.turn),s.memory))
 }
 s.due=now+1000
 return true
}
