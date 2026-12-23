'use strict';
// Team brain. Outfield roles by shirt slot, one presser + one cover, support runs into open lanes.
// Everything here only picks targets; movement limits and contact stay in match.js.
const ROLE=['Keeper','Defender','Wide L','Wide R','Forward'];
const AI={clock:0,key:'',state:['loose','loose'],press:[-1,-1],cover:[-1,-1]};
const skillOf=(d,a)=>d<1?mix(a[0],a[1],sat(d)):mix(a[1],a[2],sat(d-1));
const reaction=d=>skillOf(d,[.5,.32,.2]);
// Seconds before a goalkeeper reads a shot.
const keeperDelay=(cpu,d)=>mode==='shooting'?.22:cpu?skillOf(d,[.145,.135,.1]):.14;
const outfield=team=>players.filter(p=>+opp(p.i)===team&&p.i%5&&p.root.visible);
function laneGap(a,b,team){ // distance from the nearest rival of `team` to the line a→b
 let best=9,dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1;
 for(let r of players){if(+opp(r.i)===team||!r.root.visible)continue;let t=clamp(((r.x-a.x)*dx+(r.z-a.z)*dz)/l,0,1);if(t>.08)best=Math.min(best,hyp(r.x-a.x-dx*t,r.z-a.z-dz*t))}
 return best
}
const spaceAt=(q,team)=>players.reduce((m,r)=>+opp(r.i)!==team&&r.root.visible?Math.min(m,dist(q,r)):m,9);
function clearAI(){AI.clock=0;AI.key='';AI.press=[-1,-1];AI.cover=[-1,-1];for(let p of players)p.ai=null}
// Keep a waiting spot out of the ball carrier's way.
function clearOf(q,from,gap){let dx=q.x-from.x,dz=q.z-from.z,d=hyp(dx,dz);if(d>=gap)return q;if(d<.1){dx=0;dz=from.z>0?-1:1;d=1}return{x:from.x+dx/d*gap,z:from.z+dz/d*gap}}
function job(p,name,x,z,speed){p.ai={job:name,x:clamp(x,-HL+2,HL-2),z:clamp(z,-HW+1.2,HW-1.2),speed}}
// Keep the current holder of a duty unless somebody else is clearly better placed.
function pick(list,spot,current){
 let best=null,score=Infinity;
 for(let p of list){let s=dist(p,spot)-(p.i===current?1.3:0);if(s<score){score=s;best=p}}
 return best
}
function attackShape(team,free,carrier,diff){
 let way=team?-1:1,taken=[carrier];
 // wide players first, so the forward and defender space themselves around them
 for(let p of free.slice().sort((a,b)=>[9,3,0,1,2][a.i%5]-[9,3,0,1,2][b.i%5])){
  let r=p.i%5,bx=ball.x+clamp((carrier.vx||0)*.6,-4,4),bz=ball.z;
  let base=r===1?{x:bx-way*7.2,z:bz*.45}:r===2?{x:bx+way*5.6,z:-9.4}:r===3?{x:bx+way*5.6,z:9.4}:{x:bx+way*11.5,z:bx*way>HL-15?(bz>0?-5.8:5.8):-bz*.45}; // near goal the forward peels to the far post
  let best=null,score=-Infinity;
  for(let dx of [-3.5,0,3.5])for(let dz of [-3.5,0,3.5]){
   let c={x:clamp(base.x+dx,-HL+3,HL-3),z:clamp(base.z+dz,-HW+1.8,HW-1.8)};
   let apart=Math.min(9,...taken.map(q=>dist(c,q)));
   let s=Math.min(3,laneGap(carrier,c,team))*2.2+Math.min(5,spaceAt(c,team))*.8+Math.min(7,apart)*.9-Math.abs(dist(c,carrier)-10.5)*.3-Math.max(0,6.5-dist(c,carrier))*2-hyp(dx,dz)*.12;
   if(p.ai?.job==='support')s+=Math.max(0,2-hyp(c.x-p.ai.x,c.z-p.ai.z)*.45);
   if(s>score){score=s;best=c}
  }
  best=clearOf(best,{x:carrier.x+(carrier.vx||0)*.35,z:carrier.z+(carrier.vz||0)*.35},5.6);
  taken.push(best);job(p,'support',best.x,best.z,dist(p,best)>5?6.5:dist(p,best)>2?5.5:4.5)
 }
}
function defendShape(team,free,carrier,diff){
 let gx=team?HL:-HL,toGoal=(q,d)=>{let dx=gx-q.x,dz=-q.z,l=hyp(dx,dz)||1;return{x:q.x+dx/l*d,z:q.z+dz/l*d}};
 let pool=free.slice(),human=team===0&&!trainingMode?players[active]:null,presser=null;
 // Adam's own player counts as the presser whenever he is in range or closest.
 let mate=pick(pool,carrier,AI.press[team]);
 if(human&&human.i%5&&(dist(human,carrier)<5.5||!mate||dist(human,carrier)<=dist(mate,carrier)+1))AI.press[team]=human.i;
 else{presser=mate;AI.press[team]=presser?.i??-1}
 if(presser){
  let lead=.18+.05*diff,cpuSpeed=5.02+diff*.72+(style===0?.39:0);
  let aimAt=toGoal(carrier,.35);
  job(presser,'press',aimAt.x+(carrier.vx||0)*lead,aimAt.z+(carrier.vz||0)*lead,team?cpuSpeed:5.35);
  pool=pool.filter(p=>p!==presser)
 }
 let spot=toGoal({x:carrier.x+(carrier.vx||0)*.4,z:carrier.z+(carrier.vz||0)*.4},team?5.6:6.2),second=pick(pool,spot,AI.cover[team]);
 AI.cover[team]=second?.i??-1;
 if(second){job(second,'cover',spot.x,spot.z,(team?5.6:5.1)+diff*.35);pool=pool.filter(p=>p!==second)}
 let threats=outfield(1-team).filter(q=>q.i!==carrier.i).sort((a,b)=>Math.abs(gx-a.x)-Math.abs(gx-b.x));
 for(let q of threats){
  if(!pool.length)break;
  let m=pick(pool,q,-1),at=toGoal(q,team?1.7:2.4-diff*.35);
  job(m,'mark',at.x*.88+ball.x*.12,at.z*.85+ball.z*.15,(team?5.1:4.7)+diff*.3);pool=pool.filter(p=>p!==m)
 }
 for(let p of pool){let at=toGoal(ball,9);job(p,'protect',at.x,at.z+(p.i%5-2.5)*3,4.8)}
}
function looseShape(team,free,diff,chasing){
 let spot={x:clamp(ball.x+ball.vx*.25,-HL+1,HL-1),z:clamp(ball.z+ball.vz*.25,-HW+1,HW-1)},way=team?-1:1;
 let first=pick(free,spot,AI.press[team]),human=team===0?players[active]:null;
 if(chasing&&first&&!(human&&dist(human,spot)<=dist(first,spot)+1)){job(first,'chase',spot.x,spot.z,team?5.6+diff*.2:5.8);AI.press[team]=first.i}
 else first=null;
 for(let p of free)if(p!==first){let r=p.i%5;let q=clearOf({x:ball.x*.75+way*[0,-7.5,1,1,8.5][r],z:ball.z*.25+[0,0,-8.8,8.8,0][r]},spot,6);job(p,'shape',q.x,q.z,5.1)}
}
function teamBrain(dt,diff){
 if(mode==='passing')return;
 let held=owner>=0,flight=!held&&lastPass&&last>=0,poss=held?+opp(owner):flight?+opp(last):-1,key=owner+'/'+poss+'/'+active;
 AI.clock-=dt;
 // a change of possession is noticed after a short, difficulty-based delay
 if(key!==AI.key){AI.key=key;AI.clock=Math.min(AI.clock,reaction(diff)*.5)}
 if(AI.clock>0)return;
 AI.clock=reaction(diff);
 for(let team of [0,1]){
  let mine=outfield(team).filter(p=>p.i!==owner&&!(team===0&&p.i===active&&!trainingMode));
  AI.cover[team]=-1;
  if(poss<0){AI.state[team]='loose';looseShape(team,mine,diff,true)}
  else if(poss===team){
   AI.state[team]='attack';let carrier=held?players[owner]:{x:ball.x,z:ball.z};
   if(flight){ // the best placed team-mate runs onto the pass
    let go={x:ball.x+ball.vx*.45,z:ball.z+ball.vz*.45},r=pick(mine.filter(p=>p.i!==last),go,-1),me=team===0&&!trainingMode?players[active]:null;
    if(me&&(manual>0&&me.i!==last||dist(me,go)<6))r=null; // Adam's player is already the receiver
    AI.press[team]=-1;
    if(r){job(r,'receive',go.x,go.z,6.4);mine=mine.filter(p=>p!==r)}
   }else AI.press[team]=-1;
   attackShape(team,mine,carrier,diff)
  }else{
   AI.state[team]='defend';
   if(held&&owner%5)defendShape(team,mine,players[owner],diff);
   else looseShape(team,mine,diff,!held) // nobody charges a keeper who has the ball
  }
 }
}
// Passing choice shared by CPU, Adam's team-mates and (lightly) Adam's aimed pass.
function passScore(p,q,aim){
 let team=+opp(p.i),way=team?-1:1,d=dist(p,q),gap=laneGap(p,q,team);
 let s=(q.x-p.x)*way*(team?.75:.45)-Math.abs(d-11)*.22-Math.max(0,7-d)*1.2+Math.min(5,spaceAt(q,team))*.6+Math.min(2.2,gap)*(aim?1.3:3);
 if(aim)s+=19*(dir.x*(q.x-p.x)+dir.z*(q.z-p.z))/(d||1);
 else if(gap<.9)s-=6;
 return s
}
// What a CPU ball carrier does: 'shot', 'pass' or keep dribbling.
function carrierChoice(p,diff){
 let team=+opp(p.i),goal={x:team?-HL:HL,z:0},range=dist(p,goal),pressure=spaceAt(p,team);
 let angleOk=Math.abs(p.z)<Math.abs(goal.x-p.x)*.95+2.5,clear=range<8||players.every(r=>+opp(r.i)===team||!(r.i%5)||!r.root.visible||(r.x-p.x)*(goal.x-p.x)<0||Math.abs((r.x-p.x)*(goal.z-p.z)-(r.z-p.z)*(goal.x-p.x))/range>.55);
 if(range<16.5+diff&&angleOk&&(clear||pressure<1.6||hold>2.4))return 'shot';
 if(range<20&&angleOk&&clear&&hold>1.1&&pressure<3)return 'shot';
 if(hold>5.3)return range<19?'shot':'pass';
 if(hold<reaction(diff)+.3)return null;
 let mates=outfield(team).filter(q=>q!==p);
 let open=mates.filter(q=>laneGap(p,q,team)>1.15&&dist(p,q)>3.5);
 if(!open.length)return null;
 if(pressure<2.3+diff*.35&&hold>.85-diff*.15)return 'pass';
 let ahead=open.some(q=>(q.x-p.x)*(team?-1:1)>5&&spaceAt(q,team)>3);
 return ahead&&hold>(style===2?.9:1.5)+Math.max(0,1-diff)*1.3?'pass':null
}
// Dribble toward goal, bending round whoever is in the way.
function dribbleSpot(p){
 let team=+opp(p.i),way=team?-1:1,home=Math.atan2(way*HL-p.x,-p.z*.6),best=home,score=-Infinity;
 for(let off of [0,-.45,.45,-.9,.9,-1.4,1.4]){
  let a=home+off,c={x:p.x+Math.sin(a)*3.2,z:p.z+Math.cos(a)*3.2};
  if(Math.abs(c.z)>HW-1.4||Math.abs(c.x)>HL-1.5)continue;
  let s=Math.min(3,spaceAt(c,team))*1.5+Math.min(2,laneGap(p,c,team))-Math.abs(off)*1.1+(Math.abs(wrap(a-p.angle))<.5?.5:0);
  if(s>score){score=s;best=a}
 }
 return{x:p.x+Math.sin(best)*5,z:p.z+Math.cos(best)*5}
}
// Optional overlay: role, current job and target of every outfield player.
function aiDebug(){
 let el=$('debug');el.hidden=!profile.aidebug||!['play','pause'].includes(state);if(el.hidden)return;
 let w=innerWidth,h=innerHeight;if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 let c=el.getContext('2d'),at=(x,y,z)=>{let v=V(x,y,z).project(cam);return[(v.x+1)*w/2,(1-v.y)*h/2]};
 c.clearRect(0,0,w,h);c.font='bold 11px Arial';c.textAlign='center';
 for(let p of players){
  if(!p.root.visible||!(p.i%5))continue;
  let me=p.i===active,mine=p.i===owner,label=ROLE[p.i%5]+' · '+(mine?'ball':me?'YOU':p.ai?.job||'-'),col=opp(p.i)?'#ff9aa2':'#baff37';
  if(!me&&!mine&&p.ai){let a=at(p.x,.02,p.z),b=at(p.ai.x,.02,p.ai.z);c.strokeStyle=col;c.globalAlpha=.55;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.strokeRect(b[0]-3,b[1]-3,6,6);c.globalAlpha=1}
  let t=at(p.x,2.35,p.z);c.fillStyle='#000a';let n=c.measureText(label).width+8;c.fillRect(t[0]-n/2,t[1]-11,n,15);c.fillStyle=col;c.fillText(label,t[0],t[1])
 }
 c.fillStyle='#000b';c.fillRect(w/2-130,h-24,260,20);c.fillStyle='#fff';c.fillText(us().toUpperCase()+': '+AI.state[0]+'   |   OPPONENT: '+AI.state[1],w/2,h-10)
}
