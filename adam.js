'use strict';
// Playing as Adam, sprint energy, his celebrations, his fans and the confetti.

// ---- Play as Adam: he is the only player under control; team-mates think for themselves ----
const call={pass:0,shoot:0};
const soloOn=()=>!!profile.solo&&!trainingMode&&!shootout&&state!=='menu'&&players[4].root.visible;
const pilot=i=>soloOn()?4:i; // who should be under control
function clearAdam(){call.pass=call.shoot=0;for(let p of players){p.energy=1;p.winded=false}}
const mateHas=()=>soloOn()&&owner>=0&&owner<4;
// Buttons while a team-mate has the ball: ask for it, or tell him to shoot.
function callFor(name){
 if(name==='pass'){call.pass=1.6;message(mateName(4)+' calls for the ball!',.9)}
 else if(name==='shoot'&&owner>0){call.shoot=1.4;message(mateName(4)+': SHOOT!',.9)}
}
// The stick steers Adam, so it must not aim a team-mate's kick.
function mateKick(kind){let d=dir,r=running,k=keys;dir={x:0,z:0};running=false;kick(kind);dir=d;running=r;keys=k}
function toAdam(p){
 let a=players[4],d=dist(p,a),t=.16+d/19,run=a.vx>3.5&&a.x>p.x-3,k=run?1.2:1;
 plan={q:a,x:clamp(a.x+a.vx*t*k,-HL+2,HL-2),z:clamp(a.z+a.vz*t*k,-HW+1,HW-1)};
 if(laneGap(p,a,0)<.75&&d>6){plan.h=.5;return'lob'}
 return run&&spaceAt(a,0)>2.5?'through':'pass'
}
function mateChoice(p){
 let a=players[4],near=HL-p.x,range=hyp(near,p.z),press=spaceAt(p,0),d=dist(p,a),lane=laneGap(p,a,0),mates=outfield(0).filter(q=>q!==p);plan=null;
 if(hold<.35)return null;
 let angleOk=Math.abs(p.z)<near*1.05+2.2,clear=laneGap(p,{x:HL,z:clamp(p.z*.3,-2,2)},0)>.6;
 if(call.shoot>0&&range<20){call.shoot=0;return'shot'}
 if(call.pass>0&&d>1.8&&(lane>.75||d>6)){call.pass=0;return toAdam(p)}
 if(range<9.5&&angleOk&&(clear||press<1.3))return'shot';
 if(hold<.9)return null;
 if(lane>1&&d>3.5&&spaceAt(a,0)>1.2&&(a.x>p.x-4||press<2.2))return toAdam(p);
 if(press<2||hold>2.6){
 let q=mates.filter(q=>laneGap(p,q,0)>1&&dist(p,q)>3.5).sort((x,y)=>passScore(p,y,false)-passScore(p,x,false))[0];
 if(q){let t=.16+dist(p,q)/19;plan={q,x:clamp(q.x+q.vx*t,-HL+2,HL-2),z:clamp(q.z+q.vz*t,-HW+1,HW-1)};return'pass'}}
 return hold>4.5?(range<18?'shot':'pass'):null
}
const ratingOf=i=>Math.min(10,6+summary.goals[i]*1.45+(summary.assists[i]||0)*.8+summary.wins[i]*.16+(i%5===0?summary.saves[i>=5?1:0]*.33:0)-(yellow.includes(i)?.5:0)-(red.includes(i)?2:0));

// ---- Sprint energy ----
const tiring=()=>!!profile.tire&&!trainingMode;
function stamina(p,dt,sprint){
 if(!tiring()||!(p.i%5)){p.energy=1;p.winded=false;return}
 let me=p.i===active,rate=me?[.1,.13,.15][profile.difficulty]*(mode==='career'?1-.07*profile.skills[1]:1):.13;
 p.energy=sprint?Math.max(0,p.energy-dt*rate):Math.min(1,p.energy+dt*(p.speed<3?.28:.17));
 if(p.energy<=0)p.winded=true;else if(p.energy>.3)p.winded=false
}

// ---- Celebrations ----
let joyAt=-99,joyPick=0,faceCam=0,joyDone=true;
const joyClock=()=>state==='goal'?Math.max(0,timer-3.43):elapsed-joyAt;
const adamGoal=()=>scorer===4&&!goalTeam;
const joyKind=p=>p.i!==4?0:profile.celebration===5?joyPick:profile.celebration;
function rejoice(p,t){
 let c=joyClock(),kind=showCup?-1:joyKind(p),r=p.rig,b=p.body,tall=r.scale.y,sin=Math.sin(faceCam),cos=Math.cos(faceCam);p.turn=0;
 let arms=(z,x,e)=>{for(let a of p.arms){a.upper.rotation.z=a.s*z;a.upper.rotation.x=x;a.lower.rotation.x=e}};
 if(kind<0){r.position.y=0;r.rotation.y=0;for(let a of p.arms){a.upper.rotation.z=a.s*2.92;a.lower.rotation.x=-.42}return}
 if(kind<2){ // jump, or jump and spin
 r.position.y=.33*Math.max(0,Math.sin(t*8));for(let a of p.arms){a.upper.rotation.z=a.s*(kind?1.52:2.53);a.lower.rotation.x=-.18}if(kind)p.turn=c*3.5
 }else if(kind===2){ // knee slide towards the camera
 let k=1-(1-sat(c/1.05))**3,back=-2.6*(1-k),pump=Math.max(0,Math.sin(t*7))*sat(c-.9);
 r.position.set(sin*back,-(.479*tall-.06),cos*back);b.rotation.set(mix(-.42,-.12,k),0,0);p.head.rotation.x=-.05;arms(mix(1.25,2.2,k)+.35*pump,-.1,-.25-.5*pump);
 for(let l of p.legs){l.thigh.rotation.set(-.1,0,l.s*.17);l.shin.rotation.x=1.66;l.foot.rotation.set(.95,0,0)}
 }else if(kind===3){ // dance
 let beat=Math.sin(t*9),half=Math.cos(t*4.5);r.position.set(cos*.08*beat,-.055,-sin*.08*beat);b.rotation.z=-.17*beat;b.rotation.y=.25*half;p.head.rotation.z=.1*beat;
 for(let a of p.arms){a.upper.rotation.z=a.s*.42+.62*beat;a.upper.rotation.x=.5*half;a.lower.rotation.x=-.3}
 for(let l of p.legs){l.foot.rotation.set(0,0,0);ankle(l,.03,.055+.07*Math.max(0,beat*l.s),l.s*.12,0)}
 }else{ // aeroplane: a small circle with the arms out
 let w=2.7,R=.8,a=c*w,pace=R*w;r.position.set(R*Math.sin(a),-.05,R*Math.cos(a)-R);p.turn=a+pi/2-faceCam;
 let keep=p.gait;p.gait=pace;let u=2*pi*pace*t/(cycleOf(pace)*tall);for(let l of p.legs)gait(p,l,.5,u);p.gait=keep;
 b.rotation.set(.2,0,-.3+.08*Math.sin(t*5));p.head.rotation.z=.15;arms(1.5+.06*Math.sin(t*7),0,-.06)
 }
}
const proOpen=()=>state==='menu'&&!$('modal').hidden&&$('modal').classList.contains('proView');
function showJoy(){joyAt=elapsed;joyPick=~~(Math.random()*5)}

// ---- Fans: flags, shirts in the crowd and confetti follow the teams that are playing ----
let fansNow='';
function dressFans(){
 let kit=kitNow(),home=kit.shirt,rival=RIVALS[opponent]?codeOf(opponent):opponent.slice(0,3).toUpperCase(),hero=mateName(4).toUpperCase()+' '+mateNum(4),side=SIDES[me]?us().toUpperCase():codeOf(us()),keyNow=[home,rivalShirt,rival,hero,side].join();
 if(keyNow===fansNow)return;fansNow=keyNow;
 paintFlag(0,home,hero);paintFlag(1,kit.trim===0xffffff||inkOn(kit.trim)==='#14224a'?kit.trim:0xf4f6ff,side,home);paintFlag(2,rivalShirt,rival);people.userData.paint(home,rivalShirt)
}
const confetti=(()=>{
 let n=420,p=new Float32Array(n*3),c=new Float32Array(n*3),r=new Float32Array(n);for(let i=0;i<n;i++){p.set([rnd()-.5,rnd(),rnd()-.5],i*3);r[i]=rnd()}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(c,3));geo.setAttribute('kind',new T.BufferAttribute(r,1));
 let m=new T.Points(geo,new T.ShaderMaterial({uniforms:{t:{value:0},at:{value:V()},px:{value:1}},vertexColors:true,
 vertexShader:'attribute float kind;uniform float t,px;uniform vec3 at;varying vec3 c;varying float s;void main(){c=color;vec3 q=at+position*vec3(8.,0.,8.);q.y=2.6+position.y*5.-t*(1.1+kind*.9);q.x+=.3*sin(t*2.+kind*40.);q.z+=.25*cos(t*1.7+kind*60.);q.y=max(q.y,.03);s=.25+.75*abs(sin(t*(4.+kind*5.)+kind*30.));vec4 v=viewMatrix*vec4(q,1.);gl_PointSize=-v.z<1.6?0.:px*.05/-v.z;gl_Position=projectionMatrix*v;}',
 fragmentShader:'varying vec3 c;varying float s;void main(){if(abs(gl_PointCoord.y-.5)>.5*s)discard;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.visible=false;scene.add(m);return m
})();
function throwConfetti(x,z){
 let k=kitNow(),list=[k.shirt,k.trim,0xffffff,0xffd84a].map(h=>new T.Color(h)),a=confetti.geometry.attributes.color;for(let i=0;i<a.count;i++){let c=list[i%4];a.setXYZ(i,c.r,c.g,c.b)}a.needsUpdate=true;
 confetti.material.uniforms.t.value=0;confetti.material.uniforms.at.value.set(x,0,z);confetti.visible=true
}
// Runs once a frame, before players are posed
function tickAdam(dt){
 let p=players[4];
 if(state==='menu'){p.cheer=proOpen()&&elapsed-joyAt<2.9;if(!p.cheer)p.turn=0}
 if(state==='goal'&&timer>3.43&&!joyDone){joyDone=true;if(adamGoal()){throwConfetti(p.x,p.z);sound('claps')}}
 if(state==='play'||state==='menu'||state==='end')confetti.visible=false;
 if(confetti.visible){confetti.material.uniforms.t.value+=dt;confetti.material.uniforms.px.value=renderer.domElement.height/(2*Math.tan(cam.fov*pi/360))}
}
// The switch on the menu: the whole team, or just Adam
function whoButtons(){
 $('who').innerHTML='<button data-solo="0">Whole team</button><button data-solo="1">Just '+mateName(4)+'</button>';
 for(let b of $all('[data-solo]')){b.classList.toggle('on',+b.dataset.solo===+!!profile.solo);b.onclick=()=>{profile.solo=+b.dataset.solo;save();whoButtons()}}
}
