'use client'
import {localPlay} from './solo'
const online='https://trio-night.silkypond68.chatgpt.site/'
import {goal} from './score'
import {useState,useRef,useEffect} from 'react'
const errors={
  "Please reopen the game.": "请重新打开游戏。",
  "Enter a nickname.": "请输入昵称。",
  "Enter the six-digit room code.": "请输入六位房号。",
  "Room not found or expired.": "房间不存在或已过期。",
  "Please rejoin the room.": "请重新加入房间。",
  "Check your nickname. The room may be full or already playing.": "请检查昵称，房间可能已满或已开局。",
  "That nickname is taken. Try another.": "这个昵称已有人使用，请换一个。",
  "Wait for your turn or refresh the game.": "请等到你的回合，或刷新页面。",
  "The table is updating. Please try again.": "牌局正在更新，请重试。",
  "Connection lost. Please refresh.": "连接中断，请刷新页面。"
}
const colors='ad4684 f47b32 438dde ef503d f0598b 47bb7a f6bd49 189e91 d64e60 ff9b29 adc638 3dc7cc'.split(' ')
function Card({n,big=false,zh}){
 const links=colors.map((_,i)=>i+1).filter(k=>n+k===7||Math.abs(n-k)===7)
 return <span className={'face '+(big?'big':'')} style={{backgroundColor:'#'+colors[n-1]}}><small>{n}　　　 {n}</small><span className="friend" style={{backgroundPosition:((n-1)%3*50)+'% '+(Math.floor((n-1)/3)*100/3)+'%'}}/><strong>{n}</strong><small>{n===7?(zh?"★ 赢 ★":"★ WIN ★"):null}{links.map(k=><b key={k} style={{background:'#'+colors[k-1]}}>{k}</b>)}</small></span>
}
function Music({zh}){
 const audio=useRef(null)
 const [playing,setPlaying]=useState(false)
 const [failed,setFailed]=useState(false)
 function toggle(){
  const el=audio.current
  setFailed(false)
  if(!el.paused)el.pause()
  else el.play().catch(e=>{if(e.name!=='AbortError')setFailed(true)})
 }
 return <><audio loop preload="none" ref={audio} src="./snowbells.mp3" onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{setPlaying(false);setFailed(true)}}/>
 <button type="button" className="language music" aria-pressed={playing} aria-label={zh?'背景音乐':'Background music'} onClick={toggle}>♫ {failed?(zh?'重试':'Retry'):zh?(playing?'开':'关'):(playing?'On':'Off')}</button></>
}
export default function Page(){
 const [s,S]=useState(null),[name,N]=useState(''),[code,C]=useState(''),[err,E]=useState(''),[join,J]=useState(false),[pair,P]=useState(false),[spicy,M]=useState(false),[first,F]=useState(0),[copied,K]=useState(false)
 const [zh,setZh]=useState(false)
 const t=(en,cn)=>zh?cn:en
 useEffect(()=>{setZh(localStorage.getItem('trioLang')==='zh')},[])
 useEffect(()=>{
 document.documentElement.lang=zh?'zh-Hans':'en'
 document.title=zh?'圣诞三张一组 · 圣诞老人的礼物':'Christmas Trio · A gift from Santa'
 },[zh])
 const [opened,unwrap]=useState(false)
 const storage=PAGES?sessionStorage:localStorage
 const ref=useRef(null),lock=useRef(false),epoch=useRef(0)
 function exit(){epoch.current++;storage.removeItem('room');ref.current=null;S(null);C('');J(false);history.replaceState(null,'',location.pathname)}
 async function call(op,data={}){
 if(lock.current&&op!=='sync')return
 if(op!=='sync')lock.current=true
 const id=epoch.current
 try{
 let key=localStorage.trioId||(localStorage.trioId=crypto.randomUUID())
 let state=ref.current
 let x
 if(PAGES)x=localPlay(op,data,data.name||name)
 else {let res=await fetch('/api/play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key,name,code:state?.code||code,v:state?.v,...data}),signal:AbortSignal.timeout(9000)})
 x=await res.json()}
 if(epoch.current!==id)return
 if(x.error){if(x.gone)exit();E(x.error);return}
 if(ref.current&&x.v<ref.current.v)return
 if(op!=='sync'||!state||state.v!==x.v){unwrap(true);ref.current=x;S(x);storage.room=x.code;localStorage.trioName=x.p[x.me].name;E('')}
 else E(old=>old.startsWith('Connection')?'':old)
 }catch{E('Connection lost. Please refresh.')}finally{if(op!=='sync')lock.current=false}
 }
 useEffect(()=>{
 let c=new URLSearchParams(location.search).get('room')
 N(localStorage.trioName||'')
 if(c&&PAGES){location.replace(online+"?room="+encodeURIComponent(c));return}
 if(c){unwrap(true);C(c);J(true)}
 if(storage.room&&(!c||c===storage.room))call('sync',{code:storage.room})
 let timer=setInterval(()=>{if(!document.hidden&&ref.current&&!lock.current)call('sync')},1150)
 return ()=>clearInterval(timer)
 },[])
 useEffect(()=>{if(s?.phase==='wait')P(false)},[s?.phase,s?.p.length])
 const host=s?.me===0, mine=s?.p[s.me],live=s?.phase==='play',can=live&&s.turn===s.me&&!s.until&&!s.swap
 const paused=live&&s.p[s.turn].bot&&!!s.until
 useEffect(()=>{if(s?.phase==='end')document.querySelector('.board')?.scrollIntoView({block:'start'})},[s?.phase])
 const lastStep=useRef(0)
 function nextTurn(){
  if(Date.now()-lastStep.current<450)return
  lastStep.current=Date.now()
  call('step')
 }
 const flip=(src,high,id)=>call('flip',{src,high,id})
 const who=x=>zh&&x?.bot?x.name.replace(/^Bot /,'电脑 '):x?.name
 const names=g=>s.p.filter((_,j)=>s.pair?j%(s.p.length/2)===g:j===g).map(x=>who(x)).join(' + ')
 return <main lang={zh?"zh-Hans":"en"} className={s&&s.phase!=='wait'?'playing':''}>
 <header><b>{t('✦　CHRISTMAS TRIO','✦ 圣诞三张一组')}</b><a href="./Christmas-Trio.pdf" target="_blank">{t('Print cards ↗','打印纸牌 ↗')}</a><Music zh={zh}/><button className="language" type="button" aria-label={zh?'Switch to English':'切换到中文'} onClick={()=>{setZh(!zh);localStorage.setItem('trioLang',zh?'en':'zh')}}>{zh?'English':'中文'}</button></header>
 {err&&<aside role="alert">{zh?errors[err]||err:err}</aside>}
 {!s&&!opened?<section className="gift">
 <img src="./santa.jpg" alt={t('Santa, a reindeer and a penguin bringing Christmas presents in the snow','圣诞老人、小鹿和企鹅在雪地里送礼物')}/>
 <div className="paper">
 <div className="post">{t('NORTH POLE　✦　CHRISTMAS 2026','北极邮局　✦　2026 年圣诞节')}</div>
 <h1>{zh?<>送给 Monica<br/>和 Olivier</>:<>For Monica<br/>&amp; Olivier</>}</h1>
 <p>{zh?<>我把圣诞魔法藏进了 36 张牌里。<br/>你能找到三张圣诞老人吗？</>:<>I packed a little Christmas magic into 36 cards.<br/>Can you find all three Santas?</>}</p>
 <div className="sign">{t('With love, Santa','爱你们的圣诞老人')}</div>
 <button className="gold" onClick={()=>unwrap(true)}>{t('Open your present　✦','拆开礼物　✦')}</button>
 </div></section>:!s?<section className="home">
 <div className="fan"><Card zh={zh} n={1} big/><Card zh={zh} n={7} big/><Card zh={zh} n={3} big/></div>
 <h1>{t('Christmas Trio','圣诞三张一组')}</h1><p>{t('3–6 players　✦　15 minutes　✦　A gift from Santa','3–6 人　✦　约 15 分钟　✦　圣诞老人的礼物')}</p>
 <form onSubmit={e=>{e.preventDefault();PAGES?call('create',{solo:true,spicy}):call(join?'join':'create')}}>
 {PAGES?<a className="online" href={online}>{t("Play online with friends →","与朋友联机 →")}</a>:<div className="tabs">{[t('Create room','创建房间'),t('Join room','加入房间')].map((v,i)=><button type="button" key={v} className={join===!!i?'on':''} onClick={()=>{J(!!i);E('')}}>{v}</button>)}</div>}
 <label>{t('Nickname','昵称')}<input required maxLength={12} placeholder={t('Your nickname','请输入昵称')} value={name} onChange={e=>N(e.target.value)}/></label>
 {join&&<label>{t('Room code','房号')}<input required inputMode="numeric" maxLength={6} placeholder={t('6-digit code','请输入六位房号')} value={code} onChange={e=>C(e.target.value.replace(/\D/g,''))}/></label>}
 {!PAGES&&<button className="gold">{join?t('Join game','加入游戏'):t('Create room','创建房间')}　→</button>}
 {!join&&<div className="solo"><button type="button" onClick={()=>call('create',{solo:true,spicy,name:name.trim()||t('Player','玩家')})}>{t('❄　Play solo with 3 bots','❄　单人挑战三位电脑玩家')}</button>
 <label>{t('Solo mode','单人难度')}<select value={spicy?'advanced':'easy'} onChange={e=>M(e.target.value==='advanced')}><option value="easy">{t('Easy','简单')}</option><option value="advanced">{t('Advanced','进阶')}</option></select></label></div>}
 </form><button className="leave" onClick={()=>unwrap(false)}>{t('Read Santa’s note','重读圣诞老人的信')}</button></section>:<>
 {!PAGES&&<section className="room">{t('Room','房号')} <b>{s.code}</b> <button onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+'/?room='+s.code);K(true);setTimeout(()=>K(false),2000)}catch{prompt(t('Copy invite','复制邀请链接'),location.origin+'/?room='+s.code)}}}>{copied?t('Copied!','已复制！'):t('Copy invite','复制邀请链接')}</button></section>}
 {s.phase==='wait'?<section className="panel"><h2>{t('Players','玩家')} · {s.p.length}/6</h2>
 <p>{t('Use a separate device for each player. Share the code only with your group.','每人使用自己的设备。房号请只分享给一起玩的朋友。')}</p>
 {s.p.map((x,j)=><div className="row" key={j}><b>{j+1}　{who(x)} {x.bot?t('· Computer','· 电脑'):j===s.me?t('· You','· 你'):''}</b>{!j?t('Host','房主'):host?<button onClick={()=>call('remove',{id:j})}>{t('Remove','移除')}</button>:null}</div>)}
 {host?<>{s.p.length<6&&<button className="addBot" onClick={()=>call('bot')}>{t('＋ Add a bot','＋ 添加电脑玩家')}</button>}<label>{t('First player','先手玩家')}<select value={first} onChange={e=>F(+e.target.value)}>{s.p.map((x,j)=><option key={j} value={j}>{who(x)}</option>)}</select></label>
 <div className="tabs"><button aria-pressed={!spicy} className={!spicy?'on':''} onClick={()=>M(false)}>{t('Easy · Classic','简单 · 经典')}</button><button aria-pressed={spicy} className={spicy?'on':''} onClick={()=>M(true)}>{t('Advanced · Spicy','进阶 · 关联')}</button></div>
 <p>{spicy?t('Collect two linked triplets.','集齐两组关联数字即可获胜。'):t('Collect any three triplets.','集齐任意三组即可获胜。')} {t('Three 7s always win.','集齐三张 7 直接获胜。')}</p>
 <section className="mode"><b>{pair?t('Teams · Shared scores','组队局 · 队友共享战绩'):t('Individual · Everyone plays for themselves','个人局 · 每人独立计分')}</b>
 <p>{pair?t('Partners swap cards. No cards in the middle.','队友可以换牌，桌上没有公共牌。'):s.p.length>=3?[0,0,0,9,8,6,6][s.p.length]+t(' face-down table cards · No swaps',' 张公共暗牌 · 不换牌'):t('3–6 players · Face-down table cards · No swaps','3–6 人 · 有公共暗牌 · 不换牌')}</p>
 {(s.p.length===4||s.p.length===6)&&<button onClick={()=>P(!pair)}>{pair?t('Switch to individual play','切换到个人局'):t('Optional: switch to teams with swaps','可选玩法：组队换牌')}</button>}
 {pair&&<p>{s.p.slice(0,s.p.length/2).map((x,i)=>who(x)+' + '+who(s.p[i+s.p.length/2])).join(' / ')}</p>}</section>
 <button className="gold" disabled={s.p.length<3||(pair&&s.p.length%2!==0)} onClick={()=>{if(!pair||confirm(t('Play in teams with card swaps and no centre cards?','确认开启组队局？队友可以换牌，桌上没有公共牌。')))call('start',{pair,spicy,first})}}>{s.p.length<3?t('Need ','还需 ')+(3-s.p.length)+t(' more',' 人'):pair?t('Deal team game','开始组队局'):t('Deal individual game','开始个人局')}</button></>:<p>{t('Waiting for the host to deal','等待房主发牌')}</p>}</section>:
 <section className="board">
 <div className="banner" aria-live="polite">
 <div><small>{s.spicy?t('ADVANCED','进阶'):t('EASY','简单')} · {s.pair?t('TEAMS','组队局'):t('INDIVIDUAL','个人局')}</small>
 <h2>{!live?'★ '+names(s.winner)+t(' wins!',' 获胜！'):s.swap?s.swap==='choose'?t('Swap a card or skip','选一张牌交换，或跳过'):t('Waiting for swaps…','等待其他玩家换牌…'):s.until?s.show.every(x=>x.n===s.show[0].n)?t('A Christmas trio!','凑齐一组啦！'):t('No match. Remember those spots!','没配上，记住位置哦！'):can?t('Your turn!','轮到你啦！'):who(s.p[s.turn])+t(' is playing',' 正在翻牌')}</h2></div>
 <div><strong>{goal(s,zh)}</strong>{live&&<small>{t('Three 7s win instantly','集齐三张 7 立即获胜')}</small>}</div>
 </div>
 {!live&&s.remaining?<section className="showdown">
 <h3>{t('All cards revealed','终局亮牌')}</h3>
 {s.remaining.centre.length>0&&<div className="revealRow">
 <strong>{t('Centre cards','公共牌')}</strong>
 <div className="miniCards">{s.remaining.centre.map((n,j)=><div className="mini" key={j} aria-label={t('Spot ','位置 ')+(j+1)}>
 {n?<Card n={n} zh={zh}/>:<div className="emptySpot">–</div>}<small>#{j+1}</small></div>)}</div>
 </div>}
 {s.p.map((x,i)=><div key={i} className={'revealRow '+((s.pair?i%(s.p.length/2):i)===s.winner?'champ':'')}>
 <div className="resultName"><strong>{who(x)}{i===s.me?t(' (you)','（你）'):''}</strong>
 <small>{s.pair?t('Team ','队伍 ')+(i%(s.p.length/2)+1)+' · ':''}{x.win.length}{t(' sets',' 组')} {x.win.map(n=>'〔'+n+'〕').join(' ')}</small></div>
 <div className="miniCards">{x.count?s.remaining.hands[i].map((n,k)=><div key={k} className="mini"><Card n={n} zh={zh}/></div>):<small>{t('No cards left','没有剩余手牌')}</small>}</div>
 </div>)}
 </section>:<><div className="felt" style={{"--rivals":s.p.length-1}}>
 <div className="centre">
 {s.table.length>0&&<><div className="caption">{t('Centre cards','公共牌')} · {s.table.filter(Boolean).length}{t(' face down',' 张暗牌')}</div>
 <div className={'deck size'+s.table.length}>{s.table.map((v,j)=>{
 const flipped=s.show.find(x=>x.src===-1&&x.id===j)
 return <button key={j} aria-label={t('Spot ','位置 ')+(j+1)+(v?t(', face down','，暗牌'):flipped?t(', showing ','，已翻开 ')+flipped.n:t(', taken','，已收走'))} className={v?'down':flipped?'shown':'taken'} disabled={!can||!v} onClick={()=>flip(-1,false,j)}>{flipped?<Card zh={zh} n={flipped.n}/>:<><small>#{j+1}</small>{v?'❄':'–'}</>}</button>
 })}</div></>}
 <div className="turnReview"><div className="flipTitle">{t('This turn','本轮翻牌')} · {s.show.length}/3</div>
 <div className="trioSlots">{[0,1,2].map(j=>{
 const x=s.show[j]
 return <div key={j} className="slot">{x?<><div><Card zh={zh} n={x.n}/></div><small>{x.src<0?t('Spot ','位置 ')+(x.id+1):who(s.p[x.src])+(x.high?' ↑':' ↓')}</small></>:<div className="placeholder">{j+1}</div>}</div>
 })}</div>
 {paused&&<div className="botPause">
 <span aria-live="polite">{who(s.p[s.turn])}{t(' flipped ',' 翻出了 ')}<b>{s.show.map(x=>x.n).join(' · ')}</b>{s.until?(s.show.every(x=>x.n===s.show[0].n)?t(' · Trio!',' · 成组啦！'):t(' · No match',' · 没配上')):''}</span>
 {host?<button type="button" onClick={nextTurn}>{t('Continue','继续')} →</button>:<small>{t('Waiting for the host','等待房主继续')}</small>}
 </div>}
 <div className="hint">{s.swap?t('Choose one card to trade or skip.','选择一张手牌交换，或跳过。'):s.show.length?'':s.last?who(s.p[s.last.who])+(s.last.n?t(' collected ',' 收集了 ')+[s.last.n,s.last.n,s.last.n].join(' · '):t(' missed. Cards returned to their spots.',' 没配上，牌已放回原位。')):s.pair?t('Choose Low or High from any hand.','选择任意玩家的最小牌或最大牌。'):t('Flip a centre card or choose Low or High.','翻一张公共牌，或选择任意玩家的最小牌或最大牌。')}</div>
 </div>
 </div>
 {[0,1].map(side=><div key={side} className={'rail side'+side}>
 {s.p.map((x,j)=>j%2!==side?null:<section key={j} style={{"--position":(j-s.me+s.p.length)%s.p.length}} className={'seat '+(live&&j===s.turn&&!s.swap?'current ':'')+(j===s.me?'mine':'')}>
 <div className="player"><span className="portrait" style={{backgroundPosition:(j%3*50)+'% '+(Math.floor(j/3)*100/3)+'%'}}/><div><b>{who(x)}{j===s.me?t(' (you)','（你）'):''}</b>
 <small>{s.pair?t('Team ','队伍 ')+(j%(s.p.length/2)+1)+' · ':''}{x.count}{t(' in hand',' 张手牌')}</small></div></div>
 <div className="backs" aria-hidden="true">{Array.from({length:x.count},(_,k)=><i key={k}/>)}</div>
 <div className="collection"><strong>{s.pair?t('Team · ','全队 · '):''}{x.win.length} {zh?'组':x.win.length===1?'triplet':'triplets'}</strong>
 <div>{x.win.map(k=><span key={k} style={{borderColor:'#'+colors[k-1]}}>{k}·{k}·{k}</span>)}</div></div>
 <div className="ask">{[false,true].map(high=><button key={String(high)} aria-label={who(x)+(high?t(' High',' 最大牌'):t(' Low',' 最小牌'))} disabled={!can||!x.count} onClick={()=>flip(j,high)}>{high?t('High ↑','最大 ↑'):t('Low ↓','最小 ↓')}</button>)}</div>
 </section>)}</div>)}
 </div>
 <section className="rack"><div className="caption">{t('Your hand','你的手牌')} · {mine.hand.length}{t(' cards · Only you can see these',' 张 · 仅自己可见')}</div>
 <div className="held">{mine.hand.map((n,j)=><button key={j} disabled={s.swap!=='choose'&&(!can||(j!==0&&j!==mine.hand.length-1))} onClick={()=>s.swap?call('swap',{id:j}):flip(s.me,j!==0)}><Card zh={zh} n={n}/></button>)}</div>
 {s.swap==='choose'&&<button onClick={()=>call('swap',{id:-1})}>{t('Skip swap','跳过换牌')}</button>}
 </section>
 </>}
 {host&&(!PAGES||!live)&&<button className="finish" onClick={()=>{if(!live||confirm(t('End this round for everyone?','确定结束所有人的本局游戏吗？')))call('reset')}}>{live?t('End round','结束本局'):t('Play again','再玩一局')}</button>}
 </section>}
 <button className="leave" onClick={()=>{if(confirm(t('Leave the table? Use this browser and room code to come back.','确定离开牌桌吗？用同一浏览器和房号可重新进入。')))exit()}}>{t('Back home','返回首页')}</button></>}
 <details><summary>{t('How to play','游戏规则')}</summary>
<p>{t("Play solo against three computer players, or create a room and add bots to any empty seats. Bots remember public reveals. Bots flip until a miss or a trio. The host then taps Continue. Everyone’s remaining cards are revealed at game end.","可以单人挑战三位电脑玩家，也可以开房邀请朋友，再添加电脑玩家补足人数。电脑会记住大家翻过的牌。电脑翻到不同数字或凑齐一组才停下，由房主点「继续」。游戏结束时会亮出所有剩余的牌。")}</p><p>{t("Find three matching cards in one turn. Flip a face-down card, or ask anyone for their lowest or highest card. You can pick yourself or ask the same player again.","每回合找出三张相同的牌，凑成一组。每次可翻一张公共牌，或请任意玩家亮出手里最小或最大的一张。可以选自己，也可以连续选同一个人。")}</p>
<p>{t("If the numbers match, keep looking. If they differ, the cards go back. Remember where they were! After a miss or a set, the next player goes. An empty hand can still play.","数字相同就继续，数字不同就把牌放回原位。记住它们的位置！集齐一组或翻错后，轮到下一位。手牌用完仍可继续。")}</p>
<p>{t("Classic: collect any three sets. Spicy: collect two sets that add up to 7 or differ by 7. The little numbers show your partners. Three Santas (7s) win instantly in every mode!","简单模式集齐任意三组就赢。进阶模式需要两组关联数字，两数相加或相差为 7。牌角的小数字会提示你能配哪一组。所有模式下，集齐三张圣诞老人（7）立即获胜！")}</p>
<p>{t("Individual play is the default. Four players get seven cards each and eight face-down cards in the middle. Use any mix of table and hand cards. A miss flips cards back in the same spots.","默认是个人局。四人玩时，每人发七张牌，桌上扣放八张公共牌。可以混合使用手牌和公共牌，翻错的公共牌原地盖回。")}</p><p>{t("Optional teams share sets and have no table cards. At the start and after another team scores, both partners can secretly choose one card to trade. If either skips, both keep their cards.","组队局没有公共牌，队友共享战绩。开局时和其他队得分后，队友可以各选一张牌暗中交换。只要一人跳过，双方就保留原牌。")}</p>
<a href="./Christmas-Trio.pdf" target="_blank">{t('Printable deck & rules ↗','打印纸牌及英文规则 ↗')}</a><p>{t('Card sheets','分张打印')}　{[1,2,3,4].map(k=><a key={k} href={'./Snow-'+k+'.jpg'}> {k}　</a>)}</p></details>
 </main>
}
