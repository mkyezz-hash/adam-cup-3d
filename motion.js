'use strict';
// Time is measured in simulation seconds. Contacts are sampled before the ball is released.
let pending=null,contactFrame=false,penRun=0,penFoot=1,penPlant=0;
const mix=(a,b,t)=>a+(b-a)*t,sat=x=>clamp(x,0,1),smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function key(x,values){
 for(let i=2;i<values.length;i+=2)if(x<=values[i])return mix(values[i-1],values[i+1],smooth((x-values[i-2])/(values[i]-values[i-2])));
 return values[values.length-1]
}
const kicks={
 pass:[.104,.225,.31,.47],through:[.146,.242,.48,.65],long:[.17,.29,.61,.81],
 lob:[.184,.32,.52,.86],cross:[.20,.33,.73,.91],heel:[.129,.28,.41,.6],
 shot:[.218,.38,.85,1.17],power:[.289,.442,1.02,1.36],curl:[.186,.35,.65,.99],
 chip:[.18,.31,.47,.83],half:[.124,.31,.54,.8],volley:[.12,.38,.75,1.22],
 header:[.112,.32,.12,.2],bicycle:[.18,.81,.9,1.5],throw:[.26,.37,0,0],roll:[.21,.35,0,0],punt:[.34,.5,.8,1.45],penalty:[.31,.43,.9,1.23]
};
function cue(p,name,len,sign=1){
 p.anim={name,len,time:0,sign};return p.anim
}
function clearMotion(){
 pending=null;contactFrame=false;penRun=0;
 for(let p of players){p.anim=null;p.lead=p.i%2?-1:1;p.bank=0;p.brake=0;p.jump=0;p.gait=0;p.move=0;p.touch=0;p.keeperH=1;p.side=1;p.push=0;p.sulk=0;p.marking=false;p.route=null}
}
function tickMotion(p,dt){
 if(p.anim&&(!pending||pending.p!==p)){p.anim.time+=dt;if(p.anim.time>=p.anim.len)p.anim=null}
 p.brake=Math.max(0,p.brake-dt*3.5);
 p.bank*=Math.exp(-dt*6);
 p.sulk=Math.max(0,(p.sulk||0)-dt);
 p.touch=Math.max(0,p.touch-dt)
}
function queueStrike(p,kind,shot,power,angle,speed,range,vertical,air,style){
 let delta=wrap(angle-p.angle),heel=!shot&&kind==='pass'&&Math.abs(delta)>2.44&&!p.carry&&!playType;
 let name=air||style||(p.carry?(kind==='punt'?'punt':kind==='lob'?'throw':'roll'):kind==='punt'?'long':kind==='throw'?'throw':heel?'heel':kind==='shot'?(power>.86?'power':Math.abs(dir.z)>.48&&!opp(p.i)?'curl':'shot'):kind==='lob'&&Math.abs(p.z)>6?'cross':kind==='pass'&&range>13?'long':kind);
 let facing=heel?angle+pi:angle,turn=wrap(facing-p.angle);
 let lateral=(ball.x-p.x)*Math.cos(facing)-(ball.z-p.z)*Math.sin(facing);
 let sign=Math.abs(lateral)>.055?Math.sign(lateral):p.lead;
 let [load,recovery]=kicks[name],wind=load+Math.min(.13,Math.abs(turn)*.064);
 if(air)wind=load;
 let action=cue(p,name,wind+recovery,sign);action.hit=wind;action.height=ball.h;
 let r=name==='header'?.214:name==='bicycle'?.14:heel?-.33:name==='throw'?.35:name==='roll'?.55:.456;
 let side=sign*(air?0:.13),sin=Math.sin(facing),cos=Math.cos(facing);
 let high=air?clamp(ball.h,.46,1.93):name==='throw'?1.99:name==='roll'?.9:name==='punt'?.5:.014;
 pending={p,action,turn,start:p.angle,from:[ball.x,ball.z,ball.h],to:[p.x+r*sin+side*cos,p.z+r*cos-side*sin,high],vx:Math.sin(angle)*speed,vz:Math.cos(angle)*speed,vertical,shot};
 p.lead=-sign;p.speed=p.vx=p.vz=0;p.trick=0;p.carry=false;ball.vx=ball.vz=ball.vy=0
}
function windup(dt){
 let a=pending;if(!a)return;
 let {p,action:m}=a;
 if(m.time>=m.hit){
 owner=-1;last=lastTouch=p.i;lock=.32;lastPass=!a.shot;restart=0;airtime=0;
 p.kick=kicks[m.name][1];ball.vx=a.vx;ball.vz=a.vz;ball.vy=a.vertical;pending=null;return
 }
 m.time=Math.min(m.hit,m.time+dt);let k=smooth(m.time/m.hit);
 p.angle=a.start+a.turn*smooth(k*1.45);
 for(let j=0;j<3;j++)ball[['x','z','h'][j]]=mix(a.from[j],a.to[j],k);
 if(m.time===m.hit){sound('kick');contactFrame=true;record()}
}
// Distance covered by one full left+right cycle (before body scale), and the share of it each boot is planted.
// The cycle is capped so a planted boot never has to travel further than the leg can reach.
const WALK=3.2,REACH=.38,runOf=pace=>sat((pace-1.7)/5.8),stanceOf=pace=>.58-.36*runOf(pace);
const cycleOf=pace=>Math.min(clamp(1.04+pace*.305,1.15,3.66),2*REACH/stanceOf(pace));
const advance=(p,distance,pace)=>{p.phase+=2*pi*distance/(cycleOf(pace)*p.rig.scale.y)};
function stride(p,dt,oldSpeed,oldHeading){
 let change=wrap(p.angle-oldHeading);
 p.bank=clamp(p.bank+.24*change*p.speed,-.35,.35);
 let speed=p.speed,gain=(speed-oldSpeed)/dt,settle=1-Math.exp(-dt*10);
 p.brake=mix(p.brake,sat(-gain/16),settle);p.push=mix(p.push||0,sat(gain/14),settle);
 p.effort=sat((p.effort||0)+(speed>6.2?.2:-.11)*dt);
 p.gait=mix(p.gait||0,speed,1-Math.exp(-dt*18));
 p.move=wrap(Math.atan2(p.vx,p.vz)-p.angle);
 advance(p,speed*dt,p.gait)
}
// Two-bone leg solver. Local +Z is forward. Stop the ankle at the boot sole height.
function ankle(l,z,lift,out,tilt,weight=1){
 let h=Math.min(.842-lift,Math.sqrt(Math.max(.02,.8415**2-z*z-out*out))),reach=Math.min(.8415,Math.hypot(h,z,out)),knee=Math.acos(clamp((reach*reach-.437**2-.405**2)/(2*.437*.405),-1,1));
 let hip=-Math.atan2(z,Math.hypot(h,out))-Math.atan2(.405*Math.sin(knee),.437+.405*Math.cos(knee));
 l.thigh.rotation.x=mix(l.thigh.rotation.x,hip,weight);
 l.thigh.rotation.z=mix(l.thigh.rotation.z,Math.atan2(out,h),weight);
 l.shin.rotation.x=mix(l.shin.rotation.x,knee,weight);
 l.foot.rotation.x=mix(l.foot.rotation.x,-hip-knee+tilt,weight)
}
function gait(p,l,f,u){
 let {s,thigh,shin,foot}=l,pace=entry>0?WALK:p.gait||0,run=runOf(pace);
 let cycle=(u/(2*pi)+(s>0?.5:0))%1,stance=stanceOf(pace),air=sat((cycle-stance)/(1-stance));
 let reach=cycleOf(pace)*stance*.5*sat(pace/1.12);
 // Planted: straight back at ground speed. In the air: swing through, and draw back a little before landing.
 let carry=-2*reach*(1-stance)/stance*.55,a2=air*air,a3=a2*air;
 let z=cycle<stance?reach*(1-2*cycle/stance):reach*(6*a2-4*a3-1)+carry*(2*a3-3*a2+air);
 let lift=Math.sin(pi*air)**1.1*(.095+.30*run)*(1.38-air*.81)*sat(pace/1.12);
 let dir=entry?0:p.move||0,side=Math.sin(dir),forward=Math.cos(dir);
 foot.rotation.y=0;thigh.rotation.set(0,0,0);shin.rotation.set(0,0,0);foot.rotation.set(0,0,0);
 ankle(l,z*forward+.018,lift-p.rig.position.y,s*(p.i%5||p.carry?.044+.042*run:.13)+z*side,Math.sin(2*pi*air)*run*.54);
 if(owner===p.i&&p.i%5&&pace>.6&&!p.anim){
 let tap=Math.max(0,Math.cos(u+(s>0?pi:0)))**5;
 ankle(l,.247,.071,s*.022,.06,tap*.58);foot.rotation.y=s*tap*.36
 }
}
function motionLayer(p,t){
 let m=p.anim,body=p.body,lean=p.bank||0;
 body.rotation.z+=lean*.61;body.rotation.x+=(p.push||0)*.2-p.brake*.3;body.rotation.y+=lean*.55;
 p.head.rotation.z=-lean*.32;
 for(let l of p.legs){l.foot.rotation.z=0;l.foot.rotation.y*=.94}
 if(!m)return;
 let {name:n,sign:s}=m,u=sat(m.time/m.len),pulse=Math.sin(pi*u),hand=(a,z,x,e)=>{a.upper.rotation.z=a.s*z;a.upper.rotation.x=x;a.lower.rotation.x=e};
 if(m.hit){
 let h=m.time-m.hit,v=h<0?h/m.hit:h/(m.len-m.hit),w=key(v,[-1,0,-.59,1,0,1,.58,1,1,0]);
 let [,,back,follow]=kicks[n],sweep=key(v,[-1,0,-.4,back,0,-.45,.32,-follow,1,0]);
 let armThrow=n==='throw'||n==='roll',head=n==='header',over=n==='bicycle';
 let spring=key(v,[-1,0,-.52,.4,0,1,.32,.83,.75,0,1,0]);
 let spin=key(v,[-1,0,-.42,-.38,0,.08,.41,.48,1,0])*s;
 body.rotation.y=mix(body.rotation.y,spin,w);body.rotation.z+=s*.18*w;
 body.rotation.x+=key(v,[-1,0,-.45,.05,0,.23,.35,.34,1,0])*(n==='chip'?-.55:1);
 p.rig.position.y-=.042*w;
 if(head){p.rig.position.y+=Math.max(.09,m.height-1.55)*spring;body.rotation.x+=key(v,[-1,0,-.38,-.44,.08,.25,1,0]);p.head.rotation.x=.35*spring}
 if(over){p.rig.rotation.x=-key(v,[-1,0,0,1.85,.35,1.6,.74,.69,1,0]);p.rig.position.y=key(v,[-1,0,0,.64,.38,.18,.72,-.27,1,0])}
 for(let a of p.arms){
 let far=a.s!==s;
 if(armThrow)hand(a,.27,-2.81+1.38*spring,-.42);
 else hand(a,.23+(far?1.19:.53)*w,.26+(far?sweep:-sweep)*.61,-.44-.24*w)
 }
 for(let l of p.legs){
 let hit=l.s===s;
 if(!hit||armThrow||head){ankle(l,.026,.048,l.s*.083,0,w);continue}
 let knee=key(v,[-1,.16,-.38,1.36,0,.24,.28,.21,.62,.92,1,.18]);
 let hip=sweep-(n==='volley'?.98:n==='half'?.48:0)*spring;
 if(n==='heel')hip=-sweep*.84;
 if(over)hip=-1.22*spring;
 l.thigh.rotation.x=mix(l.thigh.rotation.x,hip,w);l.thigh.rotation.z+=s*.08*w;l.shin.rotation.x=mix(l.shin.rotation.x,knee,w);
 l.foot.rotation.x=mix(l.foot.rotation.x,n==='chip'?-.36:.14,w);
 l.foot.rotation.y=s*(n==='curl'||n==='pass'?.86:.2)*w;
 if(!over&&n!=='volley'&&n!=='half')ankle(l,n==='heel'?-.22:.196,.073,s*.036,.03,Math.max(0,1-Math.abs(v)*5))
 }
 return
 }
 if(['trap','block','poke','intercept','step','feint','shield'].includes(n)){
 let leg=p.legs[s>0?1:0],side=n==='step'?Math.sin(2*pi*u)*.29:.07;
 ankle(leg,n==='poke'?.51:n==='trap'?.27:.34,n==='block'?.46:n==='step'?.28:.13,s*side,.09,pulse);
 leg.foot.rotation.y=s*pulse*.77;body.rotation.z+=s*pulse*.29;body.rotation.y-=s*pulse*.41;
 if(n==='shield'||n==='feint')for(let a of p.arms)hand(a,.31+pulse*1.03,.16,-.45);
 }else if(n==='fall'||n==='stumble'){
 let low=key(u,[0,0,.24,1,.51,.92,1,0])*(n==='fall'?1:.41);
 p.rig.position.y-=low*.57;body.rotation.x+=low*1.05;body.rotation.z+=s*low*.45;
 for(let l of p.legs){l.thigh.rotation.x=-low*1.25;l.shin.rotation.x=low*2.1}
 for(let a of p.arms)hand(a,.41+low*.68,-1.11*low,-.58)
 }else if(n==='claim'){let w=key(u,[0,0,.28,1,.62,1,1,0]);for(let a of p.arms)hand(a,mix(.3,2.98,w),-.25*w,-.18);body.rotation.x-=.16*w;for(let l of p.legs)if(l.s===1)l.shin.rotation.x+=.9*w
 }else if(n==='foot'){ // a low save with the boot
 let w=key(u,[0,0,.22,1,.55,1,1,0]);p.rig.position.y-=.17*w;for(let l of p.legs){let hit=l.s===s;l.thigh.rotation.z=mix(l.thigh.rotation.z,l.s*(hit?.92:.12),w);l.thigh.rotation.x=mix(l.thigh.rotation.x,hit?-.1:-.75,w);l.shin.rotation.x=mix(l.shin.rotation.x,hit?.04:1.35,w);l.foot.rotation.y=l.s*(hit?1:0)*w}for(let a of p.arms)hand(a,.95*w+.3,-.3,-.4);body.rotation.z-=s*.25*w
 }else if(n==='catch'||n==='punch'||n==='parry'){
 for(let a of p.arms)hand(a,p.carry?.03:.21,-1.04-(n==='catch'?.23:1.11)*pulse,-.34);
 }else if(['appeal','frustrated','hug','salute'].includes(n)){
 if(n==='hug'){pulse=sat(u*4)*sat((1-u)*6);for(let a of p.arms)hand(a,mix(.2,.34,pulse),-1.32*pulse,-.3-.75*pulse)}
 else for(let a of p.arms)hand(a,n==='frustrated'?2.55*pulse:n==='salute'&&a.s===s?2.98*pulse:1.29*pulse,-.52*pulse,n==='frustrated'?-1.94*pulse:-.4);
 body.rotation.x+=.22*pulse
 }
}
// Faces: brows and mouth ease between calm, happy, cross and puffing.
function express(p,t,dt){
 let f=p.head.face,m=p.mood??={happy:0,cross:0,puff:0},side=+opp(p.i),n=p.anim?.name,happy=0,cross=0;
 if(p.cheer||n==='hug')happy=1;
 else if(state==='goal')side===goalTeam?happy=1:cross=1;
 else if(state==='pen'&&penDone){let shooter=p.i%5!==0;shooter===penScored?happy=1:cross=1}
 else if(['frustrated','fall','stumble','appeal'].includes(n)||p.sulk>0)cross=1;
 else if(state==='menu'||entry>0)happy=p.i===4&&proOpen()?.85:.55;
 let puff=happy>.6?0:sat(((p.effort||0)-.3)*2),ease=1-Math.exp(-dt*7);
 m.happy=mix(m.happy,happy,ease);m.cross=mix(m.cross,cross,ease);m.puff=mix(m.puff,puff,ease);
 let breath=.5+.5*Math.sin(t*9+p.i);
 {let g=sat(m.happy*1.7-.55);if(g<.08)f.grin.scale.setScalar(.001);else f.grin.scale.set(.8+.2*g,.25+.75*g,1)}
 for(let b of f.brows){b.position.y=.0045+.006*m.happy-.0035*m.cross+.002*m.puff;b.rotation.z=b.userData.s*(.12-.2*m.happy+.42*m.cross-.25*m.puff)}
 for(let c of f.lips){c.rotation.z=c.userData.s*(.05+.24*m.happy-.3*m.cross)*(1-m.puff*.7);c.position.y=-.066-.002*m.happy;c.scale.x=1+.25*m.happy}
 let wink=(t+p.i*1.37)%(3.1+p.i*.23),shut=Math.max(0,1-Math.abs(wink-.09)/.09);for(let l of f.lids)l.rotation.x=(p.i===4?-.16:0)+.13*m.happy+.12*m.cross+.92*shut;
 let open=Math.max(.5*sat(m.happy*2-1),m.puff*(.45+.55*breath));
 if(m.happy>.45)f.mouth.scale.setScalar(.001);else f.mouth.scale.set(1+.3*m.happy-.25*m.puff,.02+open,.3+.7*sat(open*3));
 p.body.rotation.x+=.03*m.puff*(breath-.5)
}
