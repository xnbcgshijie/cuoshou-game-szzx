import assert from 'node:assert/strict'
import {turn} from './game.mjs'
for(let size=2;size<=6;size++){
 const r={},tokens=Array.from({length:size},(_,k)=>turn(r,{op:k?'join':'create',size}).token)
 const play=(k,move,aim=[])=>turn(r,{op:'play',token:tokens[k],move,aim,match:r.match,round:r.round})
 assert(turn(r,{op:'join'}).error)
 assert(play(0,'x').error)
 for(let t=0;t<Math.max(2,size-1);t++)tokens.forEach((_,k)=>assert(!play(k,'g').error))
 assert(play(0,'a11',[1,1]).error)
 assert(play(0,'a66',[1,2]).error)
 if(size===2)assert(play(0,'x').error)
 if(size>=3){
  play(0,'a11',[1,2]);assert(play(0,'g').error)
  assert(!JSON.stringify(turn(r,{op:'state',token:tokens[1]})).includes('a11'))
  for(let k=1;k<size;k++)play(k,k>2?'d1':'g')
  assert.equal(r.alive.length,size-2)
  assert(play(1,'g').error)
 }
 if(!r.result){
  if(r.alive.length===2){assert(play(0,'x').error);play(0,'g');play(r.alive[1],'a1',[0])}
  else {play(0,'b1');for(const k of r.alive.slice(1))play(k,'x')}
 }
 assert(r.result)
 for(const token of tokens)turn(r,{op:'again',token,match:1})
 assert.equal(r.match,2);assert(r.energy.every(x=>!x));assert.equal(r.alive.length,size)
 assert(turn(r,{op:'play',match:1,round:1,move:'g',token:tokens[0]}).error)
 if(size===3){
  for(let t=0;t<2;t++)tokens.forEach((_,k)=>play(k,'g'))
  play(0,'x');play(1,'b1');play(2,'p',[1]);assert.equal(r.result,'平局')
 }
 console.log(size,'PASS')
}
