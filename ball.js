'use strict';
// On the ball: kinds of shot, the lightning shot, passes into space, one-twos, first touch and shielding.
let shotKind='',oneTwo=null,wall=null,wish=null,shieldFor=0,hintWait=0,tipAt=0;
const bolt={charge:0,told:false};
function clearBall(){shotKind='';oneTwo=wish=wall=null;shieldFor=0;trail.list=[];trail.mesh.visible=hint.visible=false;for(let p of players)p.first=0}

// ---- Shots ----
// Where the thumb moved while a button was held: up = chip, down = low and hard, sideways = curl.
const flick=(up,side)=>Math.max(Math.abs(up),Math.abs(side))<42?'':Math.abs(up)>=Math.abs(side)?up>0?'chip':'low':'curl';
const SHOTNAME={chip:'CHIP',low:'LOW',curl:'CURL'},GOALNAME={bolt:'⚡ LIGHTNING GOAL!',chip:'WHAT A CHIP!',curl:'WHAT A CURLER!'};
const boltReady=()=>bolt.charge>=1&&!trainingMode&&!shootout;
function charge(n){
 if(trainingMode||shootout||state!=='play')return;
 bolt.charge=Math.min(1,bolt.charge+n);
 if(bolt.charge>=1&&!bolt.told){bolt.told=true;message('⚡ LIGHTNING SHOT ready  ·  '+(owner===4||soloOn()?'hold SHOOT':'pass to '+mateName(4)),2.4);sound('zap')}
}
const keeperOut=cpu=>{let k=players[cpu?0:5];return Math.abs(k.x-(cpu?-HL:HL))};
// Rivals pick a kind of shot that suits the moment.
function rivalShot(p,diff){
 let range=hyp(p.x+HL,p.z),r=Math.random();
 if(keeperOut(true)>4.4&&range>7&&r<skillOf(diff,[.08,.35,.6]))return'chip';
 if(range>8&&Math.abs(p.z)>1.5&&r<skillOf(diff,[.05,.2,.35]))return'curl';
 return r>skillOf(diff,[.95,.75,.65])?'low':''
}
function trickShot(p,type,power,cpu){
 let way=cpu?-1:1,gx=way*HL,k=players[cpu?0:5],range=hyp(gx-p.x,p.z),diff=profile.difficulty,crowded=spaceAt(p,+cpu)<1.53;
 let side=!cpu&&Math.abs(dir.z)>.55?Math.sign(dir.z):type==='curl'&&Math.abs(p.z)>1.2?-Math.sign(p.z):k.z>=0?-1:1;
 let wild=(.42+Math.max(0,range-11)*.1+(crowded?.75:0)+p.speed*.04)*(cpu?skillOf(diff,[1.4,1.1,.85]):[.5,.8,1][diff]),off=()=>Math.random()+Math.random()-1;
 let to={x:gx},turn=0,speed,name='shot',near=.45/(range||1),from={x:p.x+(gx-p.x)*near,z:p.z-p.z*near,h:.02},quick=mode==='career'&&!cpu?1+profile.skills[0]*.035:1;
 if(type==='chip'){let T=1.3+range*.02;speed=range/T;to.z=side*1.5+off()*wild*.7;to.h=1.15+off()*(.5+wild*1.5);name='chip'}
 else if(type==='low'){speed=(17+power*8)*quick;to.z=side*(cpu?2.2:1.9)+off()*wild*1.5;to.h=.16;name=power>.7?'power':'shot'}
 else if(type==='curl'){speed=clamp(15.6+power*4+(range-9)*.95,15,25)*quick;to.z=side*2.5+off()*wild*.9;to.h=.8+power+off()*wild*.45;turn=-side*.42*Math.min(1,range/13);name='curl'}
 else{speed=32;to.z=side*2.2+off()*wild*.35;to.h=1.25+off()*wild*.3;name='power'}
 to.h=Math.max(.05,to.h);let r=aimBall(from,to,speed,turn);
 return{angle:Math.atan2(r.vx,r.vz),speed:hyp(r.vx,r.vz),vertical:r.vy,turn,name,range}
}

// ---- Passes ----
const rollTime=(v,d)=>{let k=1-.78*d/v;return k>.05?-Math.log(k)/.78:9}; // time for a rolling ball to cover d
// The best place to play a team-mate in: he gets there first, with a clear path for the ball.
function leadPass(p,q,high){
 let team=+opp(p.i),way=team?-1:1,best=null,score=-Infinity;
 for(let far of [2.5,4,5.5,7.5,9.5])for(let bend of [-.4,0,.4]){
 let c={x:q.x+way*far,z:clamp(q.z+q.vz*.35+bend*far,-HW+1.6,HW-1.6)};if(Math.abs(c.x)>HL-3.2)continue;
 let d=dist(p,c),run=(q.speed>4?.12:.38)+dist(q,c)/7.3,v=clamp(d*.55,9.5,21);while(v<21&&rollTime(v,d)>run+.1)v+=.8;
 let T=high?1.02+d*.022:Math.max(run,rollTime(v,d)),safe=1.2;
 for(let r of players)if(+opp(r.i)!==team&&r.root.visible)for(let f of high?[1]:[.4,.6,.8,1]){ // can a rival cut it out on the way?
 let m={x:mix(p.x,c.x,f),z:mix(p.z,c.z,f)};safe=Math.min(safe,.2+Math.max(0,dist(r,m)-.65)/(r.i%5?7:6)-(f<1?rollTime(v,d*f):T))}
 let s=safe*3.2+(high?1.6:Math.min(2,laneGap(p,c,team))*2.1)+far*.3-Math.abs(c.z)*.08-Math.abs(run-T)*.8;
 if(high&&players.some(r=>+opp(r.i)!==team&&r.root.visible&&dist(r,{x:mix(p.x,c.x,1.3/d),z:mix(p.z,c.z,1.3/d)})<1)){safe=-1;s-=5} // somebody is standing right in front
 if(s>score){score=s;best={...c,v,T,safe}}
 }
 if(best)best.score=score;return best||{x:clamp(q.x,-HL+2,HL-2),z:q.z,v:12,T:1,score:-9,safe:-9}
}
function lofted(p,to){let d=dist(p,to),T=.98+d*.023;return aimBall({x:p.x,z:p.z,h:.02},{x:to.x,z:to.z,h:.5},Math.max(5.5,d/T),0)}
// First moment a player can reach the moving ball.
function meetAt(p,speed){
 let path=ballPath(2.4),q=path.find(q=>q.h<1.25&&Math.max(0,dist(p,q)-.45)<=speed*q.t)||path[path.length-1];return{x:clamp(q.x,-HL+.8,HL-.8),z:clamp(q.z,-HW+.8,HW-.8)}
}
// The passer keeps running so the ball can come straight back.
function giveAndGo(p){if(trainingMode||p.i%5===0||opp(p.i))return;if(!soloOn())p.runT=2.3;oneTwo={p,t:2.5}}

// The return ball of a one-two waits until the runner is free, for a second at most.
function returnBall(dt){
 if(!wall)return;let p=players[owner];
 if(owner!==wall.i||pending||!(oneTwo?.t>0)||(wall.t-=dt)<=0||!oneTwo.p.root.visible){wall=null;return}
 if((wall.look-=dt)>0)return;wall.look=.06;let q=oneTwo.p;
 if(Math.max(leadPass(p,q).safe,leadPass(p,q,true).safe)>0){wall=null;wish=q;message('ONE-TWO!',.9);kick('through',.4);wish=null}
}

// ---- First touch ----
// A soft pass dies at the feet; a hard one runs on. The stick chooses which way the touch goes.
function firstTouch(p,impact){
 let cpu=opp(p.i),diff=profile.difficulty,me=p.i===active&&!cpu,l=me?hyp(dir.x,dir.z):0,tight=spaceAt(p,+cpu)<1.6;
 let heavy=Math.max(0,impact-9)*.1*(cpu?skillOf(diff,[1.3,.85,.5]):[.3,.65,.95][diff])*(tight?1.3:1)*(p.winded?1.3:1);
 let a=l>.3?Math.atan2(dir.x,dir.z):p.speed>1?Math.atan2(p.vx,p.vz):p.angle;a+=(Math.random()+Math.random()-1)*heavy*.8;
 let v=(l>.3?1.5:.5)+heavy*1.7;ball.vx=p.vx*.92+Math.sin(a)*v;ball.vz=p.vz*.92+Math.cos(a)*v;p.first=Math.min(.42,.13+heavy*.2)
}

// ---- Shielding ----
const marker=p=>players.filter(r=>opp(r.i)!==opp(p.i)&&r.root.visible&&r.i%5&&dist(r,p)<3.2).sort((a,b)=>dist(a,p)-dist(b,p))[0];
// Turn the back to the nearest rival; the ball follows the feet to the far side.
function guardAngle(p,a){let r=marker(p);return r?Math.atan2(p.x-r.x,p.z-r.z):a}
const shieldGrip=()=>mix(.25,1.1,sat((shieldFor-.8)/1.8)); // it works well for a moment, not for ever

// ---- What Adam sees ----
const hint=new T.Mesh(new T.RingGeometry(.5,.64,32),new T.MeshBasicMaterial({color:0xbaff37,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));hint.rotation.x=-pi/2;hint.visible=false;scene.add(hint);
// The arrow over the player under control. Drawn in the 3D picture: as a moving page element it left old copies behind on the iPad.
const arrow=(()=>{
 let part=(k,y,color,order)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5*k,.9+y,0,0,0-y*1.6,0,.5*k,.9+y,0]),3));let m=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));m.renderOrder=order;m.frustumCulled=false;return m};
 let g=new T.Group();g.add(part(1.36,.1,0x0b2433,998),part(1,0,0xbaff37,999));g.visible=false;scene.add(g);return g
})(),av=V();
function drawArrow(){
 let p=players[active];arrow.visible=!!p&&entry<=0&&!['menu','trophy','pen'].includes(state)&&!$('hud').classList.contains('clean');if(!arrow.visible)return;
 av.set(p.x,2.04,p.z).project(cam);av.x=clamp(av.x,-.96,.96);av.y=clamp(av.y,-.96,.9);av.unproject(cam);
 arrow.position.copy(av);arrow.quaternion.copy(cam.quaternion);av.applyMatrix4(cam.matrixWorldInverse);
 arrow.scale.setScalar(Math.max(.01,-av.z)*2*Math.tan(cam.fov*pi/360)*.026*Math.min(1,innerWidth/innerHeight))
}
const trail=(()=>{
 let n=26,geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));geo.setAttribute('color',new T.BufferAttribute(new Float32Array(n*6),3));
 let ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);geo.setIndex(ix);
 let mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}));mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 return{n,mesh,list:[]}
})();
const tv1=V(),tv2=V(),tv3=V();
function drawTrail(dt){
 let list=trail.list,last=list[0],b={x:ball.x,y:.14+ball.h,z:ball.z},step=last?Math.hypot(b.x-last.x,b.y-last.y,b.z-last.z):0,electric=shotKind==='bolt';
 if(!shotKind||!['play','goal'].includes(state)||owner>=0||step>3||state==='goal'&&timer>3.43){trail.list=[];trail.mesh.visible=false;return}
 if(!last||step>.12){b.j=(Math.random()-.5)*(electric?.42:0);if(!pending&&(step/(dt||1)>6||!last))list.unshift(b);else list.pop()}
 while(list.length>trail.n)list.pop();
 trail.mesh.visible=list.length>2;if(!trail.mesh.visible)return;
 let pos=trail.mesh.geometry.attributes.position,col=trail.mesh.geometry.attributes.color;
 for(let i=0;i<trail.n;i++){
 let q=list[Math.min(i,list.length-1)],r=list[Math.min(i+1,list.length-1)],o=list[Math.max(0,Math.min(i,list.length-1)-1)],f=Math.max(0,1-i/(list.length-1));
 tv1.set(o.x-r.x,o.y-r.y,o.z-r.z);tv2.set(cam.position.x-q.x,cam.position.y-q.y,cam.position.z-q.z);tv3.crossVectors(tv1,tv2).normalize();
 let w=(electric?.15:.1)*(.25+.75*f),j=i?q.j*(.4+f):0;
 pos.setXYZ(i*2,q.x+tv3.x*(j+w),q.y+tv3.y*(j+w),q.z+tv3.z*(j+w));pos.setXYZ(i*2+1,q.x+tv3.x*(j-w),q.y+tv3.y*(j-w),q.z+tv3.z*(j-w));
 for(let k=0;k<2;k++)electric?col.setXYZ(i*2+k,.02*f+.8*f**9,.3*f+.6*f**9,1.25*f):col.setXYZ(i*2+k,.34*f,.36*f,.38*f)
 }
 pos.needsUpdate=col.needsUpdate=true
}
const TIPS=['Slide your thumb UP on SHOOT to chip the keeper','Slide your thumb DOWN on SHOOT for a low, hard shot','Slide your thumb SIDEWAYS on SHOOT to curl it','Tap PASS again while the ball is moving for a one-two','Hold SKILL to keep the ball away from a rival','Good play fills the ring round SHOOT: then hold it for LIGHTNING'];
// Once a frame.
function tickBall(dt){
 drawTrail(dt);
 if(state==='play'&&entry<=0&&!trainingMode&&(profile.tips||0)<TIPS.length&&tipAt>0&&(tipAt-=dt)<=0){message('TIP  ·  '+TIPS[profile.tips||0],4.2);profile.tips=(profile.tips||0)+1;save()}
 // a ring under the team-mate who would get the pass
 let p=players[owner];if(state!=='play'||!p||pending||setUp||freeze>0||owner!==active||owner%5===0||trainingMode&&mode!=='passing'){hint.visible=false;return}
 if((hintWait-=dt)<=0){hintWait=.1;let aim=hyp(dir.x,dir.z)>.15;hint.to=outfield(0).filter(q=>q!==p).sort((a,b)=>passScore(p,b,aim)-passScore(p,a,aim))[0]}
 hint.visible=!!hint.to;if(!hint.to)return;let run=hint.to.runT>0,k=run?1.12+.12*Math.sin(elapsed*12):1;hint.position.set(hint.to.x,.035,hint.to.z);hint.scale.setScalar(k);hint.material.color.setHex(run?0xffe14a:0xbaff37)
}
