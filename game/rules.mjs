const ed=8;
function catalog(v){
 const list=[],III=v===3,hit=III?'使对方生命减半（向下取整）':'击杀对方',fail=III?'自己生命减半（向下取整）':'自己出局'
 function add(id,name,cost,cat,desc){list.push({id,name,cost,cat,desc})}
 add('g','集气',0,'经济','获得 1 气。'+(v?'若被掏成功，本轮不加气。':''))
 if(v)add('τ','掏',0,'经济','指定一人。对方出 g，夺走本次 1 气。'+(v===1?'否则自己 −1 气，负气出局。':'否则不扣气，遇到 c 按剁结算。'))
 if(v>=2){
 add('c','剁',0,'经济','有人对你出 τ，若其有气就转给你 1 气，否则你 +2 气。按掏你的人分别计算。')
 add('m','膜拜',0,'经济',III||ed<7?'指定一人。膜到任意防御 +1 气，反弹 +2 气。两人互膜各 +1 气。':'指定一人。膜到 d1～3 分别 +1/2/3 气，b1～3 分别 +2/4/6 气。回路内每人获得（人数−1）气，膜到 it 出局。')}
 if(III)add('revive','复活','2, 2, 3…','生命','生命 +1。第 n 次花 max(2,n) 气，受伤不会重置次数。要在出局前使用。')
 for(let i=1;i<=[1,3,6,6][v];i++)add('a'+i,i===5?'攻击 · 掉！':'攻击 '+i,i,'攻击','指定一人，命中'+(III?'造成 '+i+' 点伤害。':'即击杀。')+(i===5?'做砍的动作，喊「掉！」':'对攻同级抵消，高级压制低级。'))
 if(v>=2)add('x','全场攻击','人数−1','攻击','仅限至少 3 人存活。对每名对手发动 1.5 级攻击，'+(III?'每人受到 1 点伤害，反弹叠加。':'命中即击杀。')+'分路结算。')
 for(let i=1;i<=[1,2,3,3][v];i++){
 let max=v===0?1:v===1&&i===2?3:2*i
 add('d'+i,'防御 '+i,v===1&&i===2?2:i-1,'防御','挡住所有指向你的 '+(max===1?'a1':'a1～a'+max)+(v>=2?' 和 x':'')+'。'+(v===0?'不能连续出四轮。':i===3?'小心被 p 劈。':'超出范围的攻击会穿透。'))}
 if(v>=2){
 for(let i=1;i<=3;i++)add('b'+i,'反弹 '+i,i,'反弹','反弹指向你的 a1～a'+2*i+' 和 x。'+(III?'攻击者承受原伤害。':'攻击者出局。')+'小心 s 和 p。')
 add('s','剪刀',0,'特殊',(III?'针对所有出 b 的人，逐一':'针对所有反弹者和吃类玩家，逐一')+hit+'。')
 if(III||ed>=4)add('r','石头',!III&&ed===4?1:0,'特殊',(!III&&ed<6?'针对全体。':'指定至多两人。')+'对出 s 的目标，'+hit+'。')
 add('p','劈',0,'特殊','指定一人。对方出 b 或 d 则'+hit+'；否则'+fail+'。')
 add('cl','鼓掌',0,'特殊','指定一人。对方出 τ 或 m 则'+hit+'；否则'+fail+'。')
 add('t','点赞',0,'特殊','指定一人。对方出 g，将其气数清零（含本次），自己 +1 气。否则'+fail+'。')
 if(!III&&ed===8)add('it','倒赞',0,'特殊','嘲讽性空过。所有对你出 m 的玩家出局。猜错不自损，但不能防攻击。')}
 if(v===2){
 const shield='吃掉指向你的攻击费用，每个 x 算 1 气。全场免出局，剪刀、石头击杀及同吃同死除外。'
 if(ed===0)add('e','吃',2,'吃类','收走全场 g 的收益，τ 正常结算。'+shield+'怕 s。')
 else{
 add('black-e','黑吃',2,'吃类','收走全场 g 的收益。'+(ed>=3?'另打断 τ、m 的结算，每名出 τ 或 m 的玩家再给你带来 1 气。':'τ 正常结算。')+'不防攻击，怕 s。同色同死。')
 add('white-e','白吃',ed===1?2:3,'吃类',shield+'不吃 g，怕 s。同色同死。')
 }
 if(ed===7)list.find(x=>x.id==='m').desc=list.find(x=>x.id==='m').desc.replace('，膜到 it 出局','')
 }
 return list
}

const names=["房主","挑战者"];
function costM(x,n){return x==='black-e'?2:x==='white-e'?3:x[0]==='a'&&x.length===3?Number(x[1])+Number(x[2]):x==='x'?n-1:x[0]==='d'?x[1]-1:'ab'.includes(x[0])?+x[1]:0}
function resolve(E,raw,T){
 const M=raw.map(x=>x==='black-e'?'黑':x==='white-e'?'白':x)
 const black=M.includes('黑'),white=M.includes('白')
 const reasons=M.map(()=>[])
 const count=x=>M.filter(y=>y===x).length
 const n=E.length,D=E.map(()=>false),F=E.map((e,i)=>e-costM(raw[i],n))
 if(F.some(e=>e<0))throw Error('overspend')
 function attack(i,k){
  const m=M[i],j=T[i]
  if(m==='x')return 1.5
  if(m[0]!=='a')return 0
  if(m.length===2)return j===k?+m[1]:0
  return j[0]===k?+m[1]:j[1]===k?+m[2]:0
 }
 function kill(src,v){
   if(white&&!['s','r'].includes(M[src]))return
   D[v]=true
   reasons[v].push(src===v?'猜错':(src+1)+'号'+' 的 '+raw[src])
 }
 for(let i=0;i<n;i++){
   if(M[i]==='黑')F[i]+=count('g')+count('τ')+count('m')
   if(M[i]==='白')for(let k=0;k<n;k++)if(i!==k)F[i]+=M[k]==='x'?1:attack(k,i)
   if(['黑','白'].includes(M[i])&&count(M[i])>1){D[i]=true;reasons[i].push('同吃同死')}
 }
 const level=M.map(x=>x==='x'?1.5:x[0]==='a'?+x[1]:0)
 for(let i=0;i<n;i++){
  const x=M[i],j=T[i],y=M[j]
  if(level[i]){
   for(let k=0;k<n;k++)if(k!==i){
    const power=attack(i,k);if(!power)continue
    const z=M[k]
    if(attack(k,i)>=power)continue
    if('db'.includes(z[0])&&2*z[1]>=power){if(z[0]==='b')kill(k,i)}
    else kill(i,k)
   }
  }else if(x==='s'||x==='r'){
   for(let k=0;k<n;k++)if(x==='s'?(M[k][0]==='b'||['黑','白'].includes(M[k])):M[k]==='s'&&j.includes(k))kill(i,k)
  }else if(x==='p')kill(i,'db'.includes(y[0])?j:i)
  else if(x==='cl')kill(i,y==='τ'||y==='m'?j:i)
  else if(x==='t'){if(y==='g')F[i]++;else kill(i,i)}
  else if(x==='m'&&!black){
   if(y==='it')kill(j,i)
   else if(y[0]==='b'||y[0]==='d')F[i]+=Number(y[1])*(y[0]==='b'?2:1)
   else if(y==='m'){
    // Only the smallest index on each directed cycle awards its bonus.
    let k=j,len=1
    while(k>i&&M[k]==='m'&&len<n){k=T[k];len++}
    if(k===i){
     do{F[k]+=len-1;k=T[k]}while(k!==i)
     
    }
   }
  }
  else if(x==='τ'&&!black){
   if(y==='g')F[i]++
   if(y==='c'){F[j]+=E[i]?1:2;if(E[i])F[i]--}
  }else if(x==='g'){
   let gain=black?0:1
   for(let k=0;k<n;k++)if(T[k]===i){
    if(M[k]==='τ')gain=0
    if(M[k]==='t'){F[i]=0;gain=0}
   }
   F[i]+=gain
  }
 }
 return {F,D,reasons}
}

export const moves=catalog(2);export {resolve,costM}
