import {moves,resolve,costM} from './rules.mjs'
function reset(r){
 r.energy=Array(r.size).fill(0)
 r.alive=r.energy.map((_,i)=>i)
 r.pending=r.energy.map(()=>null)
 r.votes=[]
 r.log=[]
 r.round=1
 r.match++
 r.result=null
}
function settle(r){
 const ids=r.alive
 const actions=ids.map(k=>r.pending[k])
 const targets=actions.map(({move,aim})=>{
  const t=aim.map(k=>ids.indexOf(k))
  return move==='r'||t.length===2?t:t[0]??-1
 })
 const {F,D}=resolve(ids.map(k=>r.energy[k]),actions.map(a=>a.move),targets)
 ids.forEach((k,i)=>r.energy[k]=F[i])
 r.log.unshift({round:r.round++,ids,actions,F,D})
 r.log.length=Math.min(20,r.log.length)
 r.pending.fill(null)
 r.alive=ids.filter((_,i)=>!D[i])
 if(r.alive.length<2)r.result=r.alive.length?String(r.alive[0]):'平局'
}
export function turn(r,q){
 const {op,token,move,aim=[],size=2}=q
 const fail=error=>({error})
 if(op==='create'){
  if(r.keys)return fail('房号冲突，请重试')
  if(!Number.isInteger(size)||size<2||size>6)return fail('仅支持 2～6 人')
  Object.assign(r,{keys:[],players:[],size,match:0})
  reset(r)
 }
 if(!r.keys||!r.size)return fail('房间不存在或已过期')
 let i=r.keys.indexOf(token)
 if(op==='create'||op==='join'){
  if(r.keys.length>=r.size||r.result)return fail('房间已满或已结束')
  i=r.keys.length
  r.keys.push(crypto.randomUUID())
  r.players.push(typeof q.nick==='string'&&q.nick.trim()?q.nick.trim().slice(0,12):'玩家'+(i+1))
 }else if(i<0)return fail('身份无效，请返回大厅')
 else if(op==='leave'){r.closed=true;if(!r.result&&r.alive.includes(i))r.result='退出'}
 else if(op==='again'){
  if(r.closed||!r.result||r.result==='退出'||q.match!==r.match)return fail('无法重开')
  if(!r.votes.includes(i))r.votes.push(i)
  if(r.votes.length===r.size)reset(r)
 }else if(op==='play'){
  if(r.result||r.players.length!==r.size||!r.alive.includes(i)||r.match!==q.match||r.round!==q.round||r.pending[i])return fail('本轮无法提交')
  const n=r.alive.length,dual=typeof move==='string'&&/^a[1-6][1-6]$/.test(move)
  if((!dual&&!moves.some(x=>x.id===move))||(move==='x'&&n<3)||costM(move,n)>r.energy[i])return fail('动作不可用或气不足')
  const count=dual?2:move==='r'?1:move.startsWith('a')||['τ','m','p','cl','t'].includes(move)?1:0
  if(!Array.isArray(aim)||!(aim.length===count||move==='r'&&aim.length===2)||new Set(aim).size!==aim.length||aim.some(k=>k===i||!r.alive.includes(k)))return fail('目标无效')
  r.pending[i]={move,aim}
  if(r.alive.every(k=>r.pending[k]))settle(r)
 }else if(op!=='state')return fail('请刷新页面')
 const {players,energy,round,match,alive,log,result,votes}=r
 return {closed:r.closed,i,players,energy,round,match,alive,log,result,votes,size:r.size,mine:r.pending[i],ready:r.pending.map(Boolean),token:r.keys[i]}
}
export function code(q){
 return q?.op==='create'?String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000):
 typeof q?.code==='string'&&/^\d{6}$/.test(q.code)?q.code:null
}
