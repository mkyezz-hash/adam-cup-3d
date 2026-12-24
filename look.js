'use strict';
// Broadcast look: reflections, a crowd of separate people, floodlight glow, rain and a real referee.
{
 // A tiny painted stadium, used only for soft reflections on skin, boots, cloth and the ball.
 // Without it the game still runs, just with less shine.
 try{let room=new T.Scene(),sky=new T.Mesh(new T.SphereGeometry(10,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float h=normalize(d).y;vec3 c=mix(vec3(.10,.17,.08),vec3(.20,.24,.32),smoothstep(-.12,.08,h));c=mix(c,vec3(.75,.88,1.1),smoothstep(.38,.8,h));gl_FragColor=vec4(c,1.);}'}));
 room.add(sky);for(let [x,z] of [[-6,-5],[6,-5],[-6,5],[6,5]]){let l=new T.Mesh(new T.BoxGeometry(2.6,.7,2.6),new T.MeshBasicMaterial({color:new T.Color(9,9,8.6)}));l.position.set(x,5.2,z);room.add(l)}
 let maker=new T.PMREMGenerator(renderer),keep=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;
 scene.environment=maker.fromScene(room,.03).texture;renderer.toneMapping=keep;maker.dispose()}catch{renderer.toneMapping=T.ACESFilmicToneMapping;renderer.setRenderTarget(null)}
}
const lookTime={value:0},cheerUp={value:0},people=(()=>{
 const cols=8,rowsN=4,faces=Array.from({length:32},(_,k)=>[~~(rnd()*5),~~(rnd()*(k%5?3:5))]),shades=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
 const paint=(c,w,h,home=0x1c5fe0,away=0xc42a36)=>{
 c.clearRect(0,0,w,h);let W=w/cols,H=h/rowsN,skins=['#f0bd94','#d79a6c','#a96f48','#7c4a30','#5a3322'],tops=[shades(home,1),shades(home,1),shades(home,.8),shades(home,1.2),'#dfe6f2','#f4f6fa',shades(away,1),shades(away,.8),'#1d2536','#2c3444','#54616f','#e0b02c','#3b6b52','#8c97a6','#6b3f63',shades(home,.6)];
 for(let k=0;k<cols*rowsN;k++){
 let up=k%7===3||k%7===6,skin=skins[faces[k][0]],top=tops[k%tops.length],x=(k%cols)*W+W/2,y=~~(k/cols)*H,hair=['#17110e','#2b1c13','#4a2f1c','#8a6a3e','#7d7d80'][faces[k][1]];
 c.save();c.beginPath();c.rect(x-W/2+2,y+2,W-4,H-4);c.clip();c.translate(x,y);
 c.lineCap='round';c.lineJoin='round';
 let arm=(s)=>{c.strokeStyle=top;c.lineWidth=19;c.beginPath();c.moveTo(s*29,112);if(up)c.lineTo(s*43,78);else c.lineTo(s*39,160);c.stroke();c.strokeStyle=skin;c.lineWidth=13;c.beginPath();if(up){c.moveTo(s*44,72);c.lineTo(s*34,24)}else{c.moveTo(s*39,164);c.lineTo(s*15,190)}c.stroke();if(up){c.fillStyle=skin;c.beginPath();c.arc(s*33,18,9,0,7);c.fill()}};
 arm(-1);arm(1);
 c.fillStyle=skin;c.fillRect(-9,74,18,24);
 let g=c.createLinearGradient(-38,0,38,0);g.addColorStop(0,'#0006');g.addColorStop(.35,'#0000');g.addColorStop(.7,'#0000');g.addColorStop(1,'#0007');
 for(let f of [top,g]){c.fillStyle=f;c.beginPath();c.moveTo(-13,88);c.quadraticCurveTo(-38,92,-38,116);c.lineTo(-32,206);c.lineTo(32,206);c.lineTo(38,116);c.quadraticCurveTo(38,92,13,88);c.quadraticCurveTo(0,100,-13,88);c.fill()}
 if(k%3===0){c.strokeStyle=k%2?'#ffffffd0':'#0b2a80d0';c.lineWidth=9;c.beginPath();c.moveTo(-15,92);c.quadraticCurveTo(0,108,15,92);c.moveTo(6,100);c.lineTo(10,146);c.stroke()}
 c.fillStyle='#1a2232';c.fillRect(-31,200,62,56);c.fillStyle=skin;if(!up){c.beginPath();c.arc(-13,192,8,0,7);c.arc(13,192,8,0,7);c.fill()}
 c.fillStyle=skin;c.beginPath();c.ellipse(0,54,17,23,0,0,7);c.fill();
 c.fillStyle=hair;c.beginPath();c.ellipse(0,43,18.5,k%4===1?19:15,0,pi,2*pi);c.fill();if(k%4===1){c.fillRect(-18.5,42,6,34);c.fillRect(12.5,42,6,34)}
 c.fillStyle='#0007';c.fillRect(-10,51,6,3);c.fillRect(4,51,6,3);c.fillStyle=up?'#4a1414':'#0005';c.fillRect(-5,64,10,up?6:2);
 c.restore()}
 },map=texture(1024,1024,paint);map.anisotropy=2;
 const spots=[],eye=new T.Object3D();
 for(let [i,len] of [[0,70],[1,47],[3,47]]){
 let turn=i*pi/2,ox=i===1?-26-EX:i===3?26+EX:0,oz=i===0?-16-EZ:0;
 for(let k=0;k<2;k++)for(let r=0;r<12;r++){let up=-4.05+r*.75,wide=len+12;
 for(let x=-wide/2;x<wide/2;x+=.56){if(Math.abs(((x+wide)%11.5)-5.7)<.42||rnd()<.055)continue;
 let lx=x+(rnd()-.5)*.13,ly=4.45+k*6.7+up*.697+.34,lz=-4-k*6.6-up*.717+.16;
 if(i===0&&k===0&&r<1&&Math.abs(lx)<2.2)continue;
 spots.push([ox+lx*Math.cos(turn)+lz*Math.sin(turn),ly,oz-lx*Math.sin(turn)+lz*Math.cos(turn),turn])}}}
 for(let k=spots.length-1;k>0;k--){let j=~~(rnd()*(k+1));[spots[k],spots[j]]=[spots[j],spots[k]]}
 let geo=new T.PlaneGeometry(.6,1.2),cell=new Float32Array(spots.length*4),material=new T.MeshBasicMaterial({map,alphaTest:.35,alphaToCoverage:true,side:T.DoubleSide});
 material.onBeforeCompile=s=>{s.uniforms.lookTime=lookTime;s.uniforms.cheerUp=cheerUp;
 s.vertexShader='attribute vec4 cell;uniform float lookTime,cheerUp;varying float vFlash;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vMapUv*vec2(.125,.25)+cell.xy;')
 .replace('#include <begin_vertex>','#include <begin_vertex>\nfloat wave=sin(lookTime*(2.+cell.w*2.5+cheerUp*5.)+cell.z);transformed.y+=.018*wave+cheerUp*max(0.,wave)*.24*step(.25,cell.w);transformed.x+=.02*sin(lookTime*1.3+cell.z*3.)*(position.y+.6);vFlash=step(.9955,fract(sin(floor(lookTime*7.)*12.9+cell.z*78.2)*43758.5))*step(.55,cell.w)*(.18+cheerUp);');
 s.fragmentShader='varying float vFlash;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec2 spark=fract(vMapUv*vec2(8.,4.))-vec2(.5,.62);diffuseColor.rgb+=vFlash*3.*exp(-dot(spark,spark)*40.);')};
 let m=new T.InstancedMesh(geo,material,spots.length),tint=new T.Color();
 spots.forEach(([x,y,z,turn],n)=>{eye.position.set(x,y,z);eye.rotation.y=turn;let size=.9+rnd()*.2;eye.scale.set(rnd()<.5?-size:size,size,size);eye.updateMatrix();m.setMatrixAt(n,eye.matrix);
 let k=~~(rnd()*cols*rowsN);cell.set([(k%cols)/cols,1-(~~(k/cols)+1)/rowsN,rnd()*6.283,rnd()],n*4);let b=.62+.38*rnd();m.setColorAt(n,tint.setRGB(b,b,b))});
 geo.setAttribute('cell',new T.InstancedBufferAttribute(cell,4));m.frustumCulled=false;scene.add(m);m.userData.all=spots.length;m.userData.paint=(home,away)=>{let el=map.image;paint(el.getContext('2d'),el.width,el.height,home,away);map.needsUpdate=true};return m
})();
// Soft glow around the roof lights
const glow=(()=>{
 let at=[],v=V();scene.updateMatrixWorld(true);lamps.forEach((l,i)=>{if(i%2)return;l.getWorldPosition(v);at.push(v.x*.985,v.y-.05,v.z*.985)});
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(at,3));
 let map=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.12,'#dcebff99');g.addColorStop(.4,'#8fb4ff2b');g.addColorStop(1,'#5a86ff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
 let p=new T.Points(geo,new T.PointsMaterial({map,size:5.5,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.75,fog:false}));p.frustumCulled=false;scene.add(p);return p
})();
// Under floodlights every player throws a faint four-pointed shadow
const stars=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.34}),44),starAt=new T.Object3D();stars.frustumCulled=false;stars.renderOrder=1;scene.add(stars);
// Rain falls in a box that travels with the camera
const rain=(()=>{
 let n=2600,p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){let x=rnd(),y=rnd(),z=rnd();p.set([x,y,z,x,y,z],i*6);e[i*2+1]=1}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('tail',new T.BufferAttribute(e,1));
 let m=new T.LineSegments(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{lookTime,eye:{value:V()}},
 vertexShader:'attribute float tail;uniform float lookTime;uniform vec3 eye;varying float a;void main(){vec3 box=vec3(30.,18.,30.);vec3 q=position*box;q.y-=lookTime*(15.+4.*fract(position.x*37.));q.x+=lookTime*1.6;q=mod(q-eye+box*.5,box)-box*.5+eye;q+=tail*vec3(-.045,.5,0.);vec4 v=viewMatrix*vec4(q,1.);a=(1.-tail)*smoothstep(.6,3.,-v.z)*(1.-smoothstep(9.,19.,-v.z));if(q.y<0.)a=0.;gl_Position=projectionMatrix*v;}',
 fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.8,.87,.95,a*.8);}'}));m.frustumCulled=false;scene.add(m);return m
})();
// Layla, the referee, is built and animated like the players
const official=athlete(11,true);Object.assign(official,{gait:0,bank:0,brake:0,push:0,move:0,effort:0,vx:0,vz:0,lead:1});official.card=null;official.root.visible=false;
const cards=[0xffd21a,0xe3172c].map(c=>{let m=box(official.arms[1].lower,new T.MeshBasicMaterial({color:c}),0,-.41,.02,.09,.13,.006);m.visible=false;return m});
function refereeing(dt){
 let p=official,on=entry<=0&&!trainingMode&&['play','pause','pen'].includes(state);p.root.visible=on;if(!on||!(dt>0))return;
 let gx=shootout?HL-4.5:ball.x*.55,gz=shootout?-5.6:clamp(ball.z*.5-6,-HW+2,8);if(shootout&&hyp(gx-p.x,gz-p.z)>9){p.x=gx;p.z=gz}
 let dx=gx-p.x,dz=gz-p.z,far=hyp(dx,dz),want=far<.5?0:Math.min(6,far*1.5),before=p.speed,heading=p.angle;
 p.speed+=clamp(want-p.speed,-9*dt,7*dt);if(far>.01){p.vx=dx/far*p.speed;p.vz=dz/far*p.speed}p.x+=p.vx*dt;p.z+=p.vz*dt;
 let face=p.speed>2.4?Math.atan2(p.vx,p.vz):Math.atan2(ball.x-p.x,ball.z-p.z);p.angle+=clamp(wrap(face-p.angle),-5*dt,5*dt);
 stride(p,dt,before,heading);pose(p,elapsed,dt);
 // the ponytail trails behind her run
 p.sway=mix(p.sway||0,clamp(p.speed*.11,0,.75),1-Math.exp(-dt*5));p.tail.rotation.x=.12+p.sway+.1*Math.sin(p.phase*2)*sat(p.speed/3);p.tail.rotation.z=.16*Math.sin(p.phase)*sat(p.speed/3);
 if(p.card&&(p.card.t-=dt)<=0)p.card=null;
 cards.forEach((m,n)=>m.visible=!!p.card&&+p.card.red===n);
 if(p.card){let w=smooth(Math.min(1,(2.1-p.card.t)*4,p.card.t*4)),a=p.arms[1];a.upper.rotation.x=mix(a.upper.rotation.x,-.12,w);a.upper.rotation.z=mix(a.upper.rotation.z,a.s*2.95,w);a.lower.rotation.x=mix(a.lower.rotation.x,-.1,w)}
}
function dress(){
 let night=profile.night,wetDay=profile.weather;people.count=quality?people.userData.all:~~(people.userData.all*.6);
 people.material.color.setHex(night?0x8e9cc4:wetDay?0xa9b2bd:[0xe2e8f2,0xf2dccb,0xf2d3a2][profile.ground]);
 for(let [p] of spectators)p.material.color.setHex(night?0x55608a:0xb9c3d2);
 glow.visible=!!night;stars.visible=!!night&&quality>0;rain.visible=!!wetDay;rain.geometry.setDrawRange(0,quality?5200:2200)
}
// If the device cannot keep up during play, step the graphics down for this visit only
let slowTime=0,playTime=0;
function keepSmooth(dt){
 if(state!=='play'||document.hidden){playTime=0;return}
 playTime+=dt;if(playTime<2||!quality)return;slowTime=dt>1/36?slowTime+dt:Math.max(0,slowTime-dt*1.5);
 if(slowTime>3){slowTime=playTime=0;let chosen=profile.graphics;profile.graphics=quality-1;lights();venue();profile.graphics=chosen}
}
function tickLook(dt,t){
 keepSmooth(dt);
 lookTime.value=t;cheerUp.value+=((state==='goal'?1:0)-cheerUp.value)*(1-Math.exp(-dt*5));
 if(rain.visible)rain.material.uniforms.eye.value.copy(cam.position);
 if(stars.visible){let n=0;for(let p of [...players,official])for(let q=0;q<4;q++){let a=q*pi/2+.62;starAt.position.set(p.x+Math.cos(a)*.62,.013,p.z-Math.sin(a)*.62);starAt.rotation.set(-pi/2,0,a);starAt.scale.set(p.root.visible?1.7:0,p.root.visible?.42:0,1);starAt.updateMatrix();stars.setMatrixAt(n++,starAt.matrix)}stars.instanceMatrix.needsUpdate=true}
}
