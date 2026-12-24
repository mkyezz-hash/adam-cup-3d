'use strict';
// Duels for the ball, rival defending and attacking moves, and set pieces (corners and free kicks).
let camHold=0,trickWait=0,plan=null,passTo=null,setUp=null,landing=null; // a rival's chosen target, the set piece being prepared, where a high ball comes down
function clearPlay(){camHold=trickWait=0;plan=passTo=setUp=landing=null;aimLine.visible=aimRing.visible=false;for(let p of players){p.duel=p.beat=p.numb=p.wall=p.nip=p.runT=p.first=0;p.spot=null}}

// ---- Winning the ball ----
const fromBehind=(p,c)=>(Math.sin(c.angle)*(p.x-c.x)+Math.cos(c.angle)*(p.z-c.z))/(dist(p,c)||1)<-.4;
const dodging=c=>c.trick>0||['step','feint'].includes(c.anim?.name)&&c.anim.time<.34;
// A player close enough to the ball tries to nick it. Timing, angle, shielding and skill moves decide it.
function duel(p,diff,shield){
 if(p.duel>0)return false;
 let c=players[owner],cpu=opp(p.i);
 if(dodging(c)){ // sold by the trick, or clever enough to wait
 if(Math.random()<skillOf(diff,cpu?[.85,.5,.3]:[.5,.5,.5])){p.duel=1;p.beat=.6;cue(p,'stumble',.38)}else p.duel=.35;
 return false}
 if(slipAway(p,c,diff))return false;
 let chance=cpu?skillOf(diff,[.24,.46,.7]):p.i===active?skillOf(diff,[.85,.6,.4]):skillOf(diff,[.68,.52,.38]);
 if(fromBehind(p,c))chance*=.55;if(shield)chance*=shieldGrip();
 if(Math.random()<chance)return true;
 p.duel=cpu?skillOf(diff,[1.25,.85,.6]):.8;p.beat=.28;cue(p,'poke',.31,p.lead);return false
}
// Better rivals roll away from a tackle now and then.
function slipAway(p,c,diff){
 if(!opp(c.i)||c.anim||c.duel>0||fromBehind(p,c)||Math.random()>skillOf(diff,[.03,.2,.45]))return false;
 let s=((p.x-c.x)*Math.cos(c.angle)-(p.z-c.z)*Math.sin(c.angle))>0?-1:1;
 cue(c,'step',.42,s);c.duel=1.5;c.vx+=Math.cos(c.angle)*s*4.2;c.vz-=Math.sin(c.angle)*s*4.2;p.duel=.75;p.beat=.45;return true
}
// Adam's TACKLE button: best from the front or side and close in; from behind it can be a foul.
function standTackle(p){
 let d=dist(p,ball);
 if(owner>=0&&owner%5===0)return; // nobody tackles a keeper holding the ball
 if(p.duel>0||ball.h>1.15)return;
 if(owner<0){if(d<1.85&&!(p.i===last&&lock>0)){take(p.i);sound('kick')}return}
 if(d>2.3)return;
 let c=players[owner],diff=profile.difficulty,behind=fromBehind(p,c),chance=mix(1,.3,sat((d-.85)/1.1))*[1.05,.88,.76][diff]*(behind?.42:1);
 if(d<1.85&&slipAway(p,c,diff))return;
 if(d<1.85&&Math.random()<chance){take(p.i);sound('kick');charge(.1);return}
 cue(p,'poke',.36,p.lead);p.duel=[.45,.65,.8][diff];p.beat=[.2,.34,.42][diff];
 if(behind&&dist(p,c)<1.15&&Math.random()<[.1,.3,.4][diff])foul(p.i,false)
}
// Blocked balls spin away to the side instead of going straight back to the shooter.
function deflect(p){
 let pace=hyp(ball.vx,ball.vz),a=Math.atan2(-ball.vx,-ball.vz)+(Math.random()<.5?-1:1)*(.65+Math.random()*.85),v=clamp(pace*.32,4,9);
 for(let q of players)if(q!==p&&dist(q,p)<1.8)q.numb=.42;
 cue(p,'block',.33);ball.vx=Math.sin(a)*v;ball.vz=Math.cos(a)*v;ball.vy=1.2+Math.random()*1.6;lock=.3;last=lastTouch=p.i;lastPass=false;spin=0;airtime=0;sound('kick')
}
// The nearest rival stays goal-side, shows Adam wide, and steps in to win it when the moment is right.
function contain(p,c,dt,diff){
 let gx=opp(p.i)?HL:-HL,lead=.1+.07*diff,cx=c.x+c.vx*lead,cz=c.z+c.vz*lead,nx=gx-cx,nz=-cz,l=hyp(nx,nz)||1;nx/=l;nz/=l;
 let side=(p.x-c.x)*nx+(p.z-c.z)*nz,every=skillOf(diff,[2,1.2,.6]);
 if((p.nip-=dt)<=0)p.nip=every+.5;
 let go=p.nip<.5&&p.duel<=0||l<8,gap=side<0?2.6:go?.3:1.4;
 if((go||hold>2.6)&&dist(p,c)<1.7&&dist(p,ball)>dist(p,c)*.9){let bx=ball.x-c.x,bz=ball.z-c.z,b=hyp(bx,bz)||1,s=(p.x-c.x)*-bz+(p.z-c.z)*bx,k=(p.x-c.x)*bx+(p.z-c.z)*bz<0?1.25:.25;s=Math.abs(s)>.08*b?Math.sign(s):p.i%2?1:-1;return[c.x-bz/b*s*k+bx*k+c.vx*.1,c.z+bx/b*s*k+bz*k+c.vz*.1,skillOf(diff,[5.8,6.9,7.9])]} // work round a player who shields the ball
 return[cx+nx*gap+c.vx*.16,cz+nz*gap+c.vz*.16-Math.sign(c.z)*.35*sat(Math.abs(c.z)/4)*(go?0:1),skillOf(diff,[5.8,6.9,7.9])]
}

// Where a player can meet a rolling pass.
function meetBall(p){let v2=ball.vx**2+ball.vz**2;if(v2<4)return{x:ball.x,z:ball.z};let t=clamp(((p.x-ball.x)*ball.vx+(p.z-ball.z)*ball.vz)/v2,.12,1.3);return{x:ball.x+ball.vx*t*(1-.3*t),z:ball.z+ball.vz*t*(1-.3*t)}}
// ---- Rival attacks ----
const inBox=(q,team)=>Math.abs(q.x-(team?-HL:HL))<9&&Math.abs(q.z)<8;
// One player at a time sprints into the space behind the defence.
function startRun(team,free,carrier,diff){
 let way=team?-1:1,runner=free.find(p=>p.runT>0);
 if(!runner&&(AI.wait[team]=(AI.wait[team]||0)-reaction(diff))<=0&&(carrier.x*way)>-12){
 runner=free.filter(p=>p.i%5!==1&&(p.x-carrier.x)*way>-5).sort((a,b)=>(b.i===last?6:0)-(a.i===last?6:0)+(b.x-a.x)*way)[0];
 if(runner){runner.runT=1.9;AI.wait[team]=team?skillOf(diff,[4.5,2.6,1.5]):3.2}
 }
 if(!runner)return free;
 let line=Math.max(...outfield(1-team).map(q=>q.x*way),carrier.x*way),x=Math.min(HL-5,line+3.5)*way,z=0,best=-Infinity;
 for(let c of [-7.5,-4.5,-1.5,1.5,4.5,7.5]){ // the widest gap that is not on top of the carrier
 let at={x,z:c},s=Math.min(5,spaceAt(at,team))*.8+Math.min(2.5,laneGap(carrier,at,team))*1.5-Math.abs(c-runner.z)*.35-Math.max(0,4-Math.abs(c-carrier.z))*1.5;if(s>best){best=s;z=c}}
 job(runner,'run',x,z,team?skillOf(diff,[6.1,7.1,7.8]):7.3);return free.filter(p=>p!==runner)
}
// What a rival on the ball does next: 'shot', 'through', 'lob', 'pass' or null to keep dribbling.
function rivalChoice(p,diff){
 let gx=-HL,range=hyp(p.x-gx,p.z),near=p.x-gx,pressure=spaceAt(p,1),mates=outfield(1).filter(q=>q!==p);plan=null;
 let angleOk=Math.abs(p.z)<near*1.05+2.2,clear=laneGap(p,{x:gx,z:clamp(p.z*.3,-2,2)},1)>.6;
 if(range<skillOf(diff,[9.5,10,10.5])&&angleOk&&(clear||pressure<1.3||hold>1.8))return'shot';
 if(range<16&&angleOk&&clear&&hold>1&&pressure<skillOf(diff,[1.4,1.9,2.2]))return'shot';
 if(Math.abs(p.z)>6&&near<13){ // wide: look for a head or a boot in the box
 let q=mates.filter(q=>inBox(q,1)&&dist(p,q)>5).sort((a,b)=>spaceAt(b,1)-spaceAt(a,1))[0];
 if(q&&(pressure<2.6||near<5)){plan={q,x:clamp(q.x+q.vx*.6-.5,gx+2.5,0),z:q.z+q.vz*.6,h:1.45};return'lob'}
 }
 if(hold<reaction(diff)+.15)return null;
 let run=mates.find(q=>q.runT>0&&q.x<p.x-1&&spaceAt(q,1)>1);
 if(run){let x=clamp(run.x-3.6,gx+4,HL),z=clamp(run.z+run.vz*.5,-HW+2,HW-2);if(laneGap(p,{x,z},1)>skillOf(diff,[1.6,1.1,.85])&&dist(p,run)<19){plan={q:run,x,z};return'through'}}
 let open=mates.filter(q=>laneGap(p,q,1)>1.05&&dist(p,q)>3.5);
 if(!open.length)return hold>4.5&&range<20?'shot':null;
 if(pressure<skillOf(diff,[1.7,2.3,2.8])&&hold>skillOf(diff,[1.2,.75,.5]))return'pass';
 let ahead=open.some(q=>p.x-q.x>4&&spaceAt(q,1)>3);
 return ahead&&hold>(style===2?.8:1.3)+Math.max(0,1-diff)*1.3||hold>4.5?'pass':null
}
// High balls near a goal: attackers head at goal, defenders head clear. True when the ball was played.
function aerial(p,diff){
 if(owner>=0||p.duel>0||p.wall>0||!lastPass&&hyp(ball.vx,ball.vz)>13||ball.h<.56||ball.h>2.15||airtime<.25||dist(p,ball)>1.02||p.i===last&&lock>0)return false;
 let cpu=opp(p.i),own=cpu?HL:-HL,mine=Math.abs(ball.x-own)<12,theirs=Math.abs(ball.x+own)<10&&Math.abs(ball.z)<8.5;
 if(!mine&&!theirs||opp(last)===cpu&&mine)return false;
 let chance=cpu?skillOf(diff,mine?[.35,.6,.75]:[.3,.42,.5]):mine?.62:p.i===active&&manual<=0?0:.45;
 if(Math.random()>chance){p.duel=.55;return false}
 let head=ball.h>1.25;
 if(mine){cue(p,head?'header':'block',.4).hit=head?.05:undefined;ball.vx=-Math.sign(own)*(8+Math.random()*4);ball.vz=(Math.sign(ball.z)||1)*(2+Math.random()*5);ball.vy=3.4;last=lastTouch=p.i;lock=.3;lastPass=false;spin=0;airtime=0;sound('kick');return true}
 owner=p.i;queued=null;kick('shot',.46,head?'header':'volley');return true
}

// ---- Set pieces ----
const aimLine=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xd8ff5a,size:.26,transparent:true,opacity:.95,depthWrite:false})),aimRing=new T.Mesh(new T.RingGeometry(.42,.6,28),new T.MeshBasicMaterial({color:0xd8ff5a,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));
aimLine.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(90),3));aimLine.frustumCulled=false;aimLine.visible=aimRing.visible=false;scene.add(aimLine,aimRing);
// Launch speeds that make a ball pass through `to`, allowing for drag and swerve.
function aimBall(from,to,speed,swerve){
 let ux=to.x-from.x,uz=to.z-from.z,l=hyp(ux,uz)||1;ux/=l;uz/=l;
 let off=0,vy=(to.h-from.h)*speed/l+4.9*l/speed,vx,vz,path;
 for(let n=0;n<7;n++){
 let a=Math.atan2(ux*l-uz*off,uz*l+ux*off);vx=Math.sin(a)*speed;vz=Math.cos(a)*speed;path=ballPath(2.2,{x:from.x,z:from.z,h:from.h,vx,vz,vy},swerve);
 let hit=path.find(q=>(q.x-from.x)*ux+(q.z-from.z)*uz>=l);if(!hit){speed*=1.1;continue}
 off-=(hit.z-from.z)*ux-(hit.x-from.x)*uz;vy-=(hit.h-to.h)/hit.t*.8;path.end=hit.t
 }
 return{vx,vz,vy,path:path.filter(q=>q.t<=(path.end||9)+.02)}
}
// Send players to sensible places; anyone far away starts closer so nobody waits long.
function arrange(type,side,id){
 let way=side?-1:1,gx=way*HL,s=Math.sign(ball.z)||1,att=outfield(side).filter(p=>p.i!==id),def=outfield(1-side),range=hyp(gx-ball.x,ball.z);
 let put=(p,x,z)=>{if(!p)return;p.spot={x:clamp(x,-HL+.8,HL-.8),z:clamp(z,-HW+1,HW-1)};let d=dist(p,p.spot);if(d>7){p.x=mix(p.spot.x,p.x,7/d);p.z=mix(p.spot.z,p.z,7/d)}};
 let take=(list,spot)=>{let q=list.slice().sort((a,b)=>dist(a,spot)-dist(b,spot))[0];if(q){list.splice(list.indexOf(q),1);put(q,spot.x,spot.z)}return q};
 if(type==='Corner'){
 for(let q of [{x:gx-way*6.2,z:-s*3.4},{x:gx-way*4.6,z:s*2.2},{x:gx-way*10.5,z:s*1.2}])take(att,q);
 for(let q of [{x:gx-way*4.9,z:-s*2.7},{x:gx-way*3.5,z:s*1.9},{x:gx-way*8.8,z:s*.6},{x:gx-way*2,z:s*4.4}])take(def,q)
 }else{
 let near=Math.min(5.5,range-2.2),nx=(gx-ball.x)/range,nz=-ball.z/range,post=ball.z>0?1:-1;
 let a=Math.atan2(gx-ball.x,post*1.35-ball.z),wx=ball.x+Math.sin(a)*near,wz=ball.z+Math.cos(a)*near;
 for(let k of [0,-1,1]){let q=take(def,{x:wx-Math.cos(a)*k*.62,z:wz+Math.sin(a)*k*.62});if(q)q.wall=9}
 for(let q of [{x:gx-way*6.5,z:-post*5},{x:gx-way*7,z:post*6.4},{x:ball.x-way*3.4,z:ball.z-post*3.6}])take(att,q);
 for(let p of def.slice())put(p,gx-way*5.6,-post*4.3)
 }
 for(let k of [0,5]){let own=k?HL:-HL;put(players[k],own-Math.sign(own)*(own===gx?.7:3),own===gx&&type==='Free kick'?(ball.z>0?-.75:.75):0)}
}
function beginSet(type,side,id){
 let gx=side?-HL:HL,range=hyp(gx-ball.x,ball.z);
 if(type!=='Corner'&&!(type==='Free kick'&&range<22))return;
 setUp={type,side,id,t:0,aim:type==='Corner'?{x:gx-Math.sign(gx)*5.4,z:-Math.sign(ball.z)*2.8}:{z:0},key:''};
 arrange(type,side,id);
 if(type==='Free kick')setUp.aim.z=ball.z>0?-2.3:2.3;
 if(!side)message(type==='Corner'?'Corner  ·  aim with the stick, then CROSS':'Free kick  ·  aim, then hold SHOOT for power',3)
}
// The ball's real path for the current aim.
function setShot(power){
 let s=setUp,gx=s.side?-HL:HL,from={x:ball.x,z:ball.z,h:.02};
 if(s.type==='Corner'){let range=dist(ball,s.aim),turn=.1*Math.sign(ball.z)*(s.side?-1:1);return{...aimBall(from,{x:s.aim.x,z:s.aim.z,h:1.5},clamp(range*.8,11,19),turn),turn,power:.5}}
 let to={x:gx,z:s.aim.z,h:.75+power*1.15},speed=16.5+power*8.5,wall=players.filter(p=>p.wall>0),best=null;
 for(let turn of [.34,-.34,0]){ // bend it whichever way clears the wall
 let r=aimBall(from,to,speed,turn),gap=3;for(let q of r.path)if(q.h<2.1)for(let w of wall)gap=Math.min(gap,dist(q,w));
 if(!best||gap>best.gap+.12)best={...r,gap,turn,power}}
 return best
}
function strikeSet(r,shot){
 let p=players[setUp.id],s=setUp,gx=s.side?-HL:HL,cross=s.type==='Corner';
 if(!s.side){noticeTime=0;if(shot)camHold=1.25}
 plan=null;setUp=null;freeze=0;playType='';aimLine.visible=aimRing.visible=false;summary[shot?'shots':'passes'][s.side]++;
 lastTouch=p.i;airtime=0;hold=0;restart=0;spin=r.turn;for(let q of players){q.spot=null;if(q.wall)q.wall=1.7}
 let speed=hyp(r.vx,r.vz),vy=r.vy,angle=Math.atan2(r.vx,r.vz);
 if(shot){let e=s.side?skillOf(profile.difficulty,[2.6,1.9,1.4]):[.55,.85,1.05][profile.difficulty];angle+=(Math.random()+Math.random()-1)*(.035+.075*r.power**2)*e;vy+=(Math.random()+Math.random()-1)*(.5+1.5*r.power**2)*e}
 else if(cross){let q=outfield(s.side).filter(q=>q!==p).sort((a,b)=>dist(a,s.aim)-dist(b,s.aim))[0];if(q&&!s.side&&!soloOn()){active=q.i;manual=2}}
 queueStrike(p,shot?'shot':'lob',shot,r.power,angle,speed,cross?dist(ball,s.aim):hyp(gx-ball.x,ball.z),vy)
}
function shortSet(){setUp=null;noticeTime=0;freeze=0;playType='';aimLine.visible=aimRing.visible=false;restart=0;for(let q of players){q.spot=null;q.wall=0}kick('pass')}
function setAct(name,duration){
 if(setUp.side||setUp.t<.5)return;
 if(name==='pass')shortSet();else if(name==='shoot')strikeSet(setShot(setUp.type==='Corner'?.5:clamp(duration/.78,.12,1)),setUp.type!=='Corner')
}
function setTick(dt){
 let s=setUp,taker=players[s.id],away=0;s.t+=dt;
 for(let p of players){
 if(!p.root.visible||p===taker)continue;
 tickMotion(p,dt);let old=p.speed,head=p.angle,q=p.spot||p,dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz),v=Math.min(7.4,d*5);away=Math.max(away,d);
 p.vx=mix(p.vx,dx/(d||1)*v,Math.min(1,dt*9));p.vz=mix(p.vz,dz/(d||1)*v,Math.min(1,dt*9));if(d<.05)p.vx=p.vz=0;p.x+=p.vx*dt;p.z+=p.vz*dt;p.speed=hyp(p.vx,p.vz);
 p.angle+=clamp(wrap((p.speed>1.6?Math.atan2(p.vx,p.vz):Math.atan2(ball.x-p.x,ball.z-p.z))-p.angle),-dt*8,dt*8);stride(p,dt,old,head)
 }
 if(s.side){ // rivals take theirs once everybody is set
 if(s.t<1.6||away>.6&&s.t<2.6)return;
 let far=ball.z>0?-1:1;
 if(s.type==='Corner'){s.aim.z=(Math.random()<.6?far*2.9:-far*1.7);s.aim.x=-HL+4.4+Math.random()*1.6;strikeSet(setShot(.5),false)}
 else{s.aim.z=(Math.random()<.65?far:-far)*(1.7+Math.random()*1.1);strikeSet(setShot(.35+Math.random()*.4),true)}
 return}
 if(s.type==='Corner'){s.aim.x=clamp(s.aim.x+dir.x*dt*8,HL-13,HL-1.5);s.aim.z=clamp(s.aim.z+dir.z*dt*8,-8,8)}
 else s.aim.z=clamp(s.aim.z+dir.x*dt*4.2,-3.05,3.05); // seen from behind the ball, right is right
 let power=s.type!=='Corner'&&holdBtn?.name==='shoot'?clamp((performance.now()-holdBtn.at)/780,.12,1):.4,key=[s.aim.x,s.aim.z,power].map(v=>(v||0).toFixed(2)).join();
 taker.angle=Math.atan2((s.aim.x??HL)-taker.x,s.aim.z-taker.z);
 if(key!==s.key){
 s.key=key;let path=setShot(power).path,a=aimLine.geometry.attributes.position;
 for(let i=0;i<30;i++){let q=path[Math.min(path.length-1,Math.floor(i/29*(path.length-1)))];a.setXYZ(i,q.x,q.h+.14,q.z)}
 a.needsUpdate=true;let end=path[path.length-1];
 if(s.type==='Corner'){aimRing.rotation.set(-pi/2,0,0);aimRing.position.set(s.aim.x,.03,s.aim.z)}else{aimRing.rotation.set(0,pi/2,0);aimRing.position.set(HL,end.h+.14,end.z)}
 }
 aimLine.visible=aimRing.visible=true;
 if(s.t>7&&!holdBtn)strikeSet(setShot(.45),s.type!=='Corner') // taken for Adam if he waits
}
let camAt=[0,0,0];
// TV angle for Adam's free kicks and a clear view of the box at corners. True when the camera was set.
function setCamera(dt){
 if((camHold-=dt)>0&&owner!==5&&(owner<0||pending))return cam.lookAt(...camAt),true; // stay behind the ball until the free kick lands
 camHold=0;
 if(!setUp)return false;
 let s=setUp,gx=s.side?-HL:HL;
 if(s.type==='Free kick'&&!s.side){
 let dx=gx-ball.x,dz=-ball.z*.8,l=hyp(dx,dz)||1;cam.fov=44;cam.position.set(ball.x-dx/l*6.4,3.1,ball.z-dz/l*6.4);camAt=[gx-dx*.25,1.05,-ball.z*.02];cam.lookAt(...camAt);return true}
 if(s.type==='Corner'){target.lerp(V(gx*.84,0,ball.z*(ball.z>0?.42:.3)),1-Math.exp(-dt*5));let zoom=clamp(1.52/cam.aspect,.93,1.31);cam.fov=46;cam.position.set(target.x,13.5*zoom,target.z+16.8*zoom);cam.lookAt(target.x,0,target.z);return true}
 return false
}
