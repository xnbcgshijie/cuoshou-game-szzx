import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {WebSocketServer} from 'ws'
import {turn,code} from './game.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const port=Number(process.env.PORT||10000)
const files=new Map([['/',readFileSync('online.html')],['/qr.js',readFileSync('node_modules/qrcode-generator/dist/qrcode.js')]])
const server=createServer((req,res)=>{
 const path=req.url.split('?')[0],file=files.get(path==='/online.html'?'/':path)
 if(!file)return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':path==='/qr.js'?'application/javascript':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'})
 res.end(file)
})
const publicUrl=''
const rooms=new Map(),ws=new WebSocketServer({server,path:'/socket',maxPayload:2048})
function send(c,msg){if(c.readyState===1)c.send(JSON.stringify(msg))}
function update(c){
 const r=rooms.get(c.id)
 if(!r)return send(c,{error:'房间已过期',expired:true})
 const view=turn(r,{op:'state',token:c.token})
 send(c,{...view,code:c.id,publicUrl})
}
ws.on('connection',c=>{
 c.pong=true
 c.on('pong',()=>c.pong=true)
 c.on('error',()=>{})
 let budget=20,last=Date.now()
 c.on('message',raw=>{
  budget=Math.min(20,budget+(Date.now()-last)/500)-1;last=Date.now()
  if(budget<0)return c.close(1008)
  let q
  try{q=JSON.parse(raw)}catch{return c.close(1003)}
  if(!q||typeof q.op!=='string')return c.close(1003)
  const id=code(q)
  if(!id)return send(c,{error:'请输入六位房间号'})
  if(q.op==='create'&&rooms.size>=100)return send(c,{error:'房间已满'})
  const room=rooms.get(id)||{}
  const reply=turn(room,q)
  if(reply.error)return send(c,{error:reply.error,expired:q.op==='state'})
  c.id=id;c.token=reply.token
  if(q.op==='state')return update(c)
  room.active=Date.now()
  rooms.set(id,room)
  for(const peer of ws.clients)if(peer.id===id)update(peer)
 })
})
setInterval(()=>{
 for(const [id,r] of rooms)if(Date.now()-r.active>3600000)rooms.delete(id)
 for(const c of ws.clients){
  if(!c.pong){c.terminate();continue}
  if(c.id&&!rooms.has(c.id)){update(c);c.id=null}
  c.pong=false;c.ping()
 }
},25000).unref()
server.listen(port,process.env.RENDER?'0.0.0.0':'127.0.0.1',()=>console.log('Listening',port))
