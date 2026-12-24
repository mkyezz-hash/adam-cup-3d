'use strict';
// Goalkeepers: reading shots, choosing a save, coming off the line, holding the ball safely and restarting play.
const DIVE=1.02,REST=()=>({read:0,err:0,seen:false,beat:0,wait:1,rush:false,claim:false,low:0,air:9});
let guard=0,handHold=0; // seconds a keeper's throw is safe from rivals, and how far the drawn ball sits in the hands
const handSpot=V(),handTmp=V();
function clearKeepers(){guard=0;for(let p of players)p.gk=REST()}
// Adam's own keeper is reliable at every level. Rival keepers follow the difficulty.
const gkLevel=(cpu,diff)=>cpu?skillOf(diff,[.32,.64,1.05]):1.5-profile.difficulty*.4;
function ballPath(time,from=ball,s=spin){
 let b={x:from.x,z:from.z,h:from.h,vx:from.vx,vz:from.vz,vy:from.vy},list=[],dt=.03;
 for(let t=dt;t<=time;t+=dt){
 let ax=b.vx;b.vx-=s*b.vz*dt;b.vz+=s*Math.abs(ax)*dt;s*=1-dt*1.03;b.x+=b.vx*dt;b.z+=b.vz*dt;let k=1-dt*(b.h>.03?.15:.78);b.vx*=k;b.vz*=k;b.vy-=dt*9.81;b.h+=b.vy*dt;if(b.h<0){b.h=0;b.vy*=-.4}
 list.push({t,x:b.x,z:b.z,h:b.h})}
 return list
}
function crossing(path,x,way){
 let q={t:0,x:ball.x,z:ball.z,h:ball.h};
 for(let r of path){if((r.x-x)*way>=0){let k=sat((x-q.x)/((r.x-q.x)||1));return{t:mix(q.t,r.t,k),z:mix(q.z,r.z,k),h:mix(q.h,r.h,k)}}q=r}
 return null
}
function launch(p,side,height,vx,vz){p.angle=opp(p.i)?-pi/2:pi/2;p.side=side*(opp(p.i)?-1:1)||1;p.keeperH=clamp(height,.08,2);p.dive=DIVE;p.vx=vx;p.vz=vz;p.anim=null}
// Returns where the keeper wants to be and how fast to get there; starts dives and other saves on the way.
function keeperBrain(p,dt,diff){
 let g=p.gk,cpu=opp(p.i),gx=cpu?HL:-HL,out=cpu?-1:1,lvl=gkLevel(cpu,diff),drillTime=mode==='shooting';
 g.beat=Math.max(0,g.beat-dt);g.low=Math.max(0,g.low-dt);g.claim=false;
 if(p.carry)return[clamp(p.x,Math.min(gx+out,gx+out*8),Math.max(gx+out,gx+out*8)),p.z,1.5];
 // stand on the line between the ball and the middle of the goal, further out when the ball is further away
 let bx=(ball.x-gx)*out,away=Math.max(.6,hyp(bx,ball.z)),depth=away>27?3.4:clamp(.6+(away-5)*.13,.6,2.5);
 let x=gx+out*Math.max(.45,depth*Math.max(0,bx)/away),z=clamp(ball.z*depth/away,-2.85,2.85),speed=4+lvl*.5;
 if(owner<0&&!pending){
 let path=ballPath(shotKind==='chip'?2:1.5),pace=hyp(ball.vx,ball.vz),line=ball.vx*out<-.8?crossing(path,gx+out*.12,-out):null,danger=line&&Math.abs(line.z)<3.75&&line.h<2.7;
 if(airtime<g.air)g.seen=false;g.air=airtime;
 if(danger&&!g.seen){ // a new shot: how long it takes to see it, and how well it is judged
 g.seen=true;let hidden=players.some(r=>r.i!==p.i&&r.i!==last&&r.root.visible&&(r.x-p.x)*(r.x-ball.x)<0&&Math.abs((r.x-p.x)*(ball.z-p.z)-(r.z-p.z)*(ball.x-p.x))/(dist(p,ball)||1)<.45);
 g.read=(drillTime?.2:skillOf(lvl,[.215,.17,.12]))+(hidden?.07:0)+(players.some(r=>r.wall>0)?.09:0); // a wall blocks the view
 if(shotKind==='chip')g.read=skillOf(lvl,[.6,.5,.4])+Math.max(0,(p.x-gx)*out-1.8)*skillOf(lvl,[.24,.2,.16]);if(shotKind==='curl')g.read+=skillOf(lvl,[.17,.215,.23])*sat((dist(p,ball)-7.5)/4);if(shotKind==='low')g.read+=.035;if(shotKind==='bolt')g.read+=.11; // caught out
 g.err=((Math.random()+Math.random()-1)*skillOf(lvl,[1.7,1.15,.62])-spin*skillOf(lvl,[1.4,.9,.4]))*sat((pace-7)/14)
 }
 // loose balls, through balls and crosses the keeper can reach first
 if(!drillTime&&(!danger||pace<12)&&!(shotKind==='chip'&&g.seen&&g.read>0)&&!(last===p.i&&lock>0)){
 let q=path.find(q=>(q.x-gx)*out>-.1&&(q.x-gx)*out<9.5&&Math.abs(q.z)<8.4&&q.h<2.3&&Math.max(0,dist(p,q)-.62)/(6+lvl*.35)+.1<=q.t);
 if(q){
 let rival=9,mate=9;for(let r of players)if(r.i%5&&r.root.visible){let t=Math.max(0,dist(r,q)-.55)/6.9;if(opp(r.i)===cpu)mate=Math.min(mate,t);else rival=Math.min(rival,t)}
 if(danger||q.t<rival+(q.h>1.2?.25:-.12)&&!(mate<q.t-.3&&rival>q.t+.5)){
 g.claim=true;if(q.h>1.55&&q.t<.36&&!p.anim){cue(p,'claim',.62);p.jump=.3}
 return[q.x,q.z,6.5+lvl*.35]}
 }}
 if(danger&&(g.read-=dt)>0&&shotKind==='chip')return[p.x,p.z,1]; // flat-footed
 if(danger&&g.read<=0){
 let meet=crossing(path,p.x,-out)||line,aim=clamp(meet.z+g.err,-3.4,3.4),gap=aim-p.z,far=Math.abs(gap),side=Math.sign(gap)||1;
 x=p.x;z=aim;speed=4.7+lvl*.5;
 if(!p.react&&!p.dive&&meet.t<clamp((far-.5)/5.4+.09,.14,.46)){
 p.react=skillOf(lvl,[1.35,1.1,.85]);p.keeperH=clamp(meet.h,.06,2);
 if(far>.62)launch(p,side,meet.h,0,side*clamp((far-.6)/Math.max(.12,meet.t),1.2,4.5+lvl*.55));
 else if(meet.h>1.6){cue(p,'claim',.55);p.jump=.22}
 else if(meet.h<.55&&far>.24)cue(p,'foot',.5,side*(cpu?-1:1))
 }}
 g.rush=false
 }else if(owner>=0&&owner%5&&opp(owner)!==cpu&&!drillTime&&!trainingMode){
 let c=players[owner],far=hyp(c.x-gx,c.z),reach=skillOf(lvl,[8,11.5,13])+(g.rush?1.5:0);
 let covered=players.some(r=>r.i%5&&r.root.visible&&opp(r.i)===cpu&&(r.x-c.x)*out<.2&&Math.abs((r.x-c.x)*-c.z-(r.z-c.z)*(gx-c.x))/(far||1)<1.7);
 g.rush=far<reach&&!covered;
 if(g.rush){ // close the attacker down, then go to ground at the feet
 let gap=dist(ball,p),stop=clamp(far-1.5,.7,7.5),k=stop/far;x=mix(gx,c.x,k);z=c.z*k;speed=4.1+lvl*.55;
 if(gap<1.9&&!p.react&&!p.dive&&!c.trick&&Math.random()<dt*skillOf(lvl,[.8,1.7,2.7])){
 let dx=ball.x+c.vx*.12-p.x,dz=ball.z+c.vz*.12-p.z,l=hyp(dx,dz)||1;launch(p,Math.sign(dz)||1,.16,dx/l*4.6,dz/l*4.6);g.low=.55;p.react=1.3}
 }}else g.rush=false;
 return[x,z,speed]
}
// A ball within reach of a keeper: hold it, push it away from danger, or be beaten by it. True when dealt with.
function keeperTouch(p,diff){
 let g=p.gk,cpu=opp(p.i),gx=cpu?HL:-HL,out=cpu?-1:1,lvl=gkLevel(cpu,diff),flying=p.dive?DIVE-p.dive:0;
 if(g.beat>0||flying>.8)return false;
 let high=p.anim?.name==='claim',reach=p.dive?.76+(g.low?.42:.78)*Math.sin(pi*sat(flying/.7)):high?.88:.76;
 if(shotKind==='chip'&&g.read>0&&ball.h>1.25)return false; // over his head before he can jump
 if(ball.h>(p.dive?2.1:high?2.5:2.02)||dist(p,ball)>=reach)return false;
 if(owner>=0){take(p.i);return true}
 let pace=hyp(ball.vx,ball.vz),stretch=Math.abs(ball.z-p.z),side=Math.sign(ball.z-p.z)||Math.sign(ball.z)||1,shot=pace>9&&ball.vx*out<0&&!(lastPass&&ball.h>1);
 if(shot&&stretch<.8){let foe=players.filter(r=>r.i%5&&r.root.visible&&opp(r.i)!==cpu).sort((a,b)=>dist(a,ball)-dist(b,ball))[0];if(foe&&Math.abs(foe.z-ball.z)>.6)side=Math.sign(ball.z-foe.z)} // push it away from the nearest rival
 let crowd=!shot&&ball.h>1.35&&players.some(r=>r.i%5&&r.root.visible&&opp(r.i)!==cpu&&dist(r,p)<1.3);
 if(!shot&&!crowd){take(p.i);return true}
 let push=()=>{lastTouch=last=p.i;lock=.36;lastPass=false;spin=0;airtime=0;p.react=Math.min(p.react,skillOf(lvl,[.9,.65,.45]));sound('kick')};
 if(crowd){cue(p,'punch',.43);ball.vx=out*11;ball.vz=side*7;ball.vy=4.2;push();return true}
 if(p.dive&&stretch>1.12&&Math.random()>skillOf(lvl,[.5,.66,.84])-(ball.h>1.75?.16:0)){g.beat=.5;ball.vx*=.93;ball.vz+=side*.8;return false} // only a fingertip
 if(shotKind==='bolt'&&Math.random()<skillOf(lvl,[.6,.5,.4])){g.beat=.5;cue(p,'parry',.36);ball.vx*=.85;sound('kick');return false} // straight through his gloves
 let effort=(shotKind==='bolt'?.3:0)+pace/30+stretch*.27+(ball.h>1.8?.2:0)+Math.random()*.14;
 if(effort<1.02+lvl*.05){
 if(cpu&&Math.random()<skillOf(lvl,[.1,.04,.01])){summary.saves[+cpu]++;cue(p,'parry',.36);ball.vx=out*2.6;ball.vz=side*3.4;ball.vy=1.2;push();return true} // rivals sometimes spill one
 take(p.i);return true}
 summary.saves[+cpu]++;if(!p.dive)cue(p,'parry',.36);
 let room=Math.abs(gx-ball.x),vx=Math.max(5.5,pace*.42),t=room/vx+.02,round=side*(4-side*ball.z)/t;
 if(ball.h>1.7&&room<3.4){ball.vx=-out*vx;ball.vz*=.3;ball.vy=(2.95-ball.h)/t+4.9*t} // over the bar
 else if(Math.abs(round)<16&&room<3.4){ball.vx=-out*vx;ball.vz=round;ball.vy=1.4} // round the post
 else{ball.vx=out*2.8;ball.vz=side*9.5;ball.vy=2.2} // out towards the wing
 push();return true
}
// Rivals step back while a keeper has the ball in hand.
function giveRoom(p,dt){
 for(let q of players)if(q.i%5&&q.root.visible&&opp(q.i)!==opp(p.i)){let dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz);if(d<3.4){if(d<.05){dx=opp(p.i)?-1:1;dz=0;d=1}let m=Math.min(3.4-Math.min(d,3.4),dt*6.5);q.x=clamp(q.x+dx/d*m,-HL+.8,HL-.8);q.z=clamp(q.z+dz/d*m,-HW+.8,HW-.8)}}
}
const safeMate=p=>{let team=+opp(p.i),q=outfield(team).sort((a,b)=>passScore(p,b,false)-passScore(p,a,false))[0];return q&&laneGap(p,q,team)>2.5&&spaceAt(q,team)>3.4};
function keeperRestart(p){
 if(p.dive||hold<.45)return;
 if(p.i===0&&soloOn()){ // Adam calls for it, or the keeper decides
 if(call.pass>0||hold>p.gk.wait+.8&&laneGap(p,players[4],0)>1.6&&spaceAt(players[4],0)>2.5){call.pass=0;mateKick(toAdam(p));return}
 if(hold<p.gk.wait+1.2)return;
 if(safeMate(p))mateKick('pass');else if(hold>p.gk.wait+2.5)mateKick('punt');return}
 if(p.i===0&&!trainingMode){
 if(queued){let q=queued;queued=null;act(q.name,q.duration,q.swipe,true,q.side);return}
 if(hold<4.5)return
 }else if(hold<p.gk.wait)return;
 if(safeMate(p))kick('pass');else if(hold>(p.i===0?6:p.gk.wait+2))kick(players.some(q=>q.i%5&&q.root.visible&&opp(q.i)===opp(p.i)&&spaceAt(q,+opp(q.i))>4.5)?'lob':'punt')
}
// Draw a held ball in the hands, wherever the arms are.
function drawHeld(dt){
 let p=players.find(p=>p.i%5===0&&p.carry>.5&&p.root.visible);
 if(state==='pen'||state==='menu')p=null;
 if(p){p.root.updateMatrixWorld(true);handSpot.set(0,0,0);for(let a of p.arms){handTmp.set(-a.s*.06,-.33,.1);a.lower.localToWorld(handTmp);handSpot.addScaledVector(handTmp,.5)}handSpot.y=Math.max(.14,handSpot.y)}
 handHold=p?Math.min(1,handHold+dt*9):Math.max(0,handHold-dt*9);
 if(handHold>0){football.position.lerp(handSpot,smooth(handHold));ballShadow.position.x=football.position.x;ballShadow.position.z=football.position.z}
}
