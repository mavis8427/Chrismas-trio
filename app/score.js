export function linked(a,b){return a+b===7||Math.abs(a-b)===7}
export function goal(s,zh=false){
 const w=s.p[s.me].win
 if(s.phase==='end'){
 const won=s.p[s.winner].win
 if(won.includes(7))return zh?'集齐三张 7，立即获胜！':'Three 7s win instantly!'
 if(!s.spicy)return zh?'已集齐三组！':'Three triplets collected!'
 const a=won.find(n=>won.some(k=>linked(k,n)))
 const b=won.find(k=>linked(a,k))
 return zh?'获胜组合：'+a+' 和 '+b:'Winning link: '+a+' and '+b
 }
 if(!s.spicy)return zh?'再收集 '+(3-w.length)+' 组就赢了':(3-w.length)+' more triplet'+(w.length===2?'':'s')+' to win'
 if(!w.length)return zh?'集齐两组关联数字，例如三张 2 和三张 5':'Collect two linked triplets, like 2s and 5s'
 const taken=s.p.flatMap(x=>x.win)
 const targets=Array.from({length:12},(_,i)=>i+1).filter(n=>!taken.includes(n)&&w.some(k=>linked(n,k)))
 if(zh)return targets.length?'再集齐三张 '+targets.join(' 或三张 ')+' 就赢了':'关联牌已被收走，试试新的组合吧'
 return targets.length?'Win with three '+targets.map(n=>n+'s').join(' or three '):'Links taken. Start a new link.'
}
