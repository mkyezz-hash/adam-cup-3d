'use strict';
const T=THREE,$=s=>document.getElementById(s),pi=Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),hyp=Math.hypot;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.04,170),renderer=new T.WebGLRenderer({canvas:$('field'),antialias:true,alpha:false,powerPreference:'high-performance'});
let quality=1;function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,[1,1.6,2][quality],Math.sqrt([840000,1750000,3100000][quality]/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)}
resize();addEventListener('resize',resize);
let seed=77;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const V=(...args)=>new T.Vector3(...args),group=(parent=scene,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
const materials=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8);
function mat(c){if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));return materials.get(c)}
function mesh(g,geo,c,x=0,y=0,z=0){let o=new T.Mesh(geo,mat(c));g.add(o);o.position.set(x,y,z);return o}
function shape(g,geo,c,x,y,z,w,h,d){let m=mesh(g,geo,c,x,y,z);m.scale.set(w,h,d);return m}
const box=(g,...a)=>shape(g,cube,...a),oval=(g,...a)=>shape(g,sphere,...a);
function texture(w,h,paint){let el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h);let map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map}
function flat(map){return new T.MeshBasicMaterial({map,side:T.DoubleSide})}
function plane(g,m,x,y,z,w,h){return mesh(g,new T.PlaneGeometry(w,h),m,x,y,z)}
function batch(g){
 let parts=g.children.filter(o=>o.isMesh&&!o.material.map&&!o.material.transparent&&!o.material.isMeshBasicMaterial);
 if(parts.length<2)return;
 let p=[],n=[],colors=[],ind=[],tmp=V();
 for(let m of parts){m.updateMatrix();let a=m.geometry.attributes,normal=new T.Matrix3().getNormalMatrix(m.matrix),offset=p.length/3;
 for(let i=0;i<a.position.count;i++){tmp.fromBufferAttribute(a.position,i).applyMatrix4(m.matrix);p.push(tmp.x,tmp.y,tmp.z);tmp.fromBufferAttribute(a.normal,i).applyMatrix3(normal).normalize();n.push(tmp.x,tmp.y,tmp.z);let c=m.material.color;colors.push(c.r,c.g,c.b)}
 if(m.geometry.index)for(let k of m.geometry.index.array)ind.push(offset+k);else for(let i=0;i<a.position.count;i++)ind.push(offset+i);g.remove(m)}
 let geo=new T.BufferGeometry();for(let [key,data] of [['position',p],['normal',n],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3));geo.setIndex(ind);mesh(g,geo,new T.MeshLambertMaterial({vertexColors:true}))
}
scene.background=new T.Color(0x91bee9);scene.fog=new T.FogExp2(0xc2dbf9,.009);
scene.add(new T.HemisphereLight(0xf1f6ff,0x9eac91,1.86));
let sun=new T.DirectionalLight(0xfff3df,2.03);sun.position.set(-8,15,7);scene.add(sun);
let rim=new T.DirectionalLight(0xc1daff,1.2);rim.position.set(1,4,-9);scene.add(rim);
let grass=texture(2048,1280,(c,w,h)=>{
 let img=c.createImageData(w,h),a=img.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let k=4*(j*w+i),f=.91+.11*(Math.floor((i-144)/126)&1)+.035*Math.sin(i/49+j/28)+.035*(Math.floor(j/102)&1)+(rnd()-.5)*.23;
 a[k]=55*f;a[k+1]=129*f;a[k+2]=59*f;a[k+3]=255}
 c.putImageData(img,0,0);
 for(let i=0;i<47000;i++){let x=rnd()*w,y=rnd()*h;c.fillStyle=rnd()<.45?'#dfe7a318':'#071e180f';c.fillRect(x,y,1,3+rnd()*4)}
 for(let side of [-1,1])for(let i=0;i<11000;i++){let x=1024+side*(870-rnd()**2*130),y=640+(rnd()+rnd()-1)*162;c.fillStyle='#b9925c13';c.fillRect(x,y,3,2)}
 c.translate(w/2,h/2);c.scale(40,40);c.lineWidth=.098;c.strokeStyle='#f5fff1';c.fillStyle='#fff';c.strokeRect(-22,-12,44,24);
 function arc(x,y,r,a=0,b=pi*2){c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
 arc(0,0,3.7);arc(0,0,.08);c.beginPath();c.moveTo(0,-12);c.lineTo(0,12);c.stroke();
 for(let s of [-1,1]){c.strokeRect(22*s,-7,-7*s,14);c.strokeRect(22*s,-4.4,-2.4*s,8.8);arc(16.5*s,0,.1);let v=s>0?pi:0;arc(16.5*s,0,3,v-pi/3,v+pi/3);
 for(let t of [-1,1]){let u=Math.atan2(-t,-s);arc(22*s,12*t,.82,u-pi/4,u+pi/4)}}
 let fade=c.createLinearGradient(0,-16,0,16);fade.addColorStop(0,'#001b31a0');fade.addColorStop(.17,'#00182b00');fade.addColorStop(.82,'#00182b00');fade.addColorStop(1,'#00182b99');c.fillStyle=fade;c.fillRect(-26,-16,52,32)
});
const turf=plane(scene,new T.MeshLambertMaterial({map:grass}),0,0,0,51.2,32);turf.receiveShadow=true;turf.rotation.x=-pi/2;
const stands=group(),white=0xf7f8ff,navy=0x102037;
box(stands,navy,0,-.14,0,98,.22,90);
let nets=[],spectators=[],banners=[],lamps=[];function lineSet(g,lines,color,opacity=1){let o=new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial({color,transparent:opacity<1,opacity}));g.add(o);nets.push([o,o.geometry.attributes.position.array.slice()])}
for(let s of [-1,1]){
 let l=[];for(let z of [-3.25,3.25]){box(stands,white,22*s,1.22,z,.115,2.44,.115);box(stands,white,23.4*s,1.22,z,.05,2.44,.05);
 for(let i=0;i<=10;i++)l.push(V(s*(22+i*.14),0,z),V(s*(22+i*.14),2.44,z));
 for(let i=0;i<=17;i++)l.push(V(22*s,i*.143,z),V(23.4*s,i*.143,z))}
 box(stands,white,22*s,2.44,0,.12,.12,6.62);box(stands,white,23.4*s,2.44,0,.05,.05,6.5);
 for(let i=0;i<=46;i++){let z=i*6.5/46-3.25;l.push(V(22*s,2.44,z),V(23.4*s,2.44,z),V(23.4*s,2.44,z),V(23.4*s,0,z))}
 for(let i=0;i<=17;i++)l.push(V(23.4*s,i*.143,-3.25),V(23.4*s,i*.143,3.25));
 for(let i=0;i<=10;i++)l.push(V(s*(22+i*.14),2.44,-3.25),V(s*(22+i*.14),2.44,3.25));
 lineSet(scene,l,0xffffff,.63);
 for(let t of [-1,1]){box(stands,white,22.07*s,.69,12.07*t,.03,1.38,.03);box(stands,0xffc826,22.24*s,1.26,12.07*t,.36,.25,.035)}
}
const banner=flat(texture(2048,128,(c,w,h)=>{c.fillStyle='#091d45';c.fillRect(0,0,w,h);c.font='italic 1000 78px Arial';c.fillStyle='#bcff37';c.fillText('ADAM CUP   ///',50,93);c.fillStyle='white';c.fillText('PLAY TOGETHER',695,93);c.fillStyle='#2965f8';c.fillRect(1450,0,600,h);c.fillStyle='white';c.fillText('ADAM FC',1530,93)}));
const crowd=flat(texture(2048,1024,(c,w,h)=>{
 c.fillStyle='#081426';c.fillRect(0,0,w,h);
 for(let r=0;r<16;r++){
 let y=r*64+35;c.fillStyle='#1b2a40';c.fillRect(0,y,w,3);
 for(let i=0;i<76;i++){let x=(i+.5)*26.9+5*rnd();if(i%25<2)continue;
 let skin=['#efa773','#a76644','#6f432f','#de9766'][~~(rnd()*4)],shirt=['#125df2','#112e84','#e1e7fc','#d42e38','#ebbb23','#3c5460','#081c33','#1250c6'][~~(rnd()*8)];
 c.save();c.translate(x,y+6*rnd());c.rotate((rnd()-.5)*.3);c.scale(.75,1);c.fillStyle=skin;c.beginPath();c.ellipse(0,-15,8,11,0,0,7);c.fill();c.fillStyle='#281a18';c.beginPath();c.arc(0,-19,8,pi,2*pi);c.fill();
 for(let side of [-1,1]){c.strokeStyle=skin;c.lineWidth=6;c.beginPath();c.moveTo(side*11,1);c.lineTo(side*18,rnd()<.26?-31:21);c.stroke()}
 c.fillStyle=shirt;c.beginPath();c.roundRect(-14,-5,28,41,7);c.fill();c.fillStyle='#0005';c.fillRect(-13,13,26,24);c.restore()}
 c.fillStyle='rgba(0,10,29,'+(.09+(.35*(16-r)/16))+')';c.fillRect(0,y-35,w,64)}
}));
let lamp=flat(texture(1024,64,(c,w,h)=>{c.fillStyle='#061932';c.fillRect(0,0,w,h);c.fillStyle='#f3ffff';for(let i=0;i<32;i++)for(let j=0;j<2;j++)c.fillRect(32*i,32*j,27,25)}));
for(let i=0;i<4;i++){
 if(i===2)continue;let side=group();side.rotation.y=i*pi/2;side.position.set(i===1?-26:i===3?26:0,0,i===0?-16:i===2?16:0);
 let len=i%2?40:58;
 for(let j=-4;j<=4;j++){
 let pole=group(side,j*5.1,2.6+Math.abs(j%2)*1.2,-1.8-Math.abs(j%2)*1.3);box(pole,0xabbdce,0,0,0,.037,2.6,.037);
 let flag=plane(pole,banner,1,.73,0,2,1.05);flag.geometry=new T.PlaneGeometry(2,1.05,10,2);flag.material=flat(texture(256,128,c=>{c.fillStyle=j%3?'#0f52ca':'#be2239';c.fillRect(0,0,256,128);c.fillStyle='white';c.font='italic 900 60px Arial';c.fillText(j%3?'ADAM':'RKT',30,85);c.fillRect(0,8,256,6);c.fillRect(0,114,256,6)}));banners.push([flag,pole,j])}
 for(let j=-4;j<=4;j++){
 let light=plane(side,lamp,j*len/9,7.77,-5.86,5,.26);lamps.push(light)
 }
 for(let j=0;j<4;j++)plane(side,banner,(j-1.5)*len/4,.48,.58,len/4,.96);
 for(let k=0;k<2;k++){
 for(let j=0;j<3;j++){let p=plane(side,crowd,(j-1)*(len+12)/3,4.45+k*6.7,-4-k*6.6,(len+12)/3,9);p.rotation.x=-.8;spectators.push([p,p.position.y,j+k*3])}
 box(side,navy,0,1.24+k*6.7,-k*6.6,len+11,.5,1.2);box(side,0x398bff,0,1.24+k*6.7,.65-k*6.6,len+11,.12,.12)}
 box(side,navy,0,15,-6,len+16,.42,18);
 for(let j=-6;j<=6;j++){let x=j*len/11;box(side,0x425576,x,14.55,-6,.19,.55,18);box(side,navy,x,13.98,2.8,.18,1.5,.18);plane(side,lamp,x,13.9,3.02,4.3,.38)}
 box(side,navy,0,13.47,2.85,len+16,.23,.21);batch(side)
}
batch(stands);
function loft(g,c,rows){
 let p=[],ix=[],uv=[],N=20;
 for(let i=0;i<rows.length;i++){
 let [y,w,d,z=0,x=0]=rows[i];
 for(let j=0;j<=N;j++){
 let a=j*2*pi/N;p.push(x+Math.sin(a)*w,y,z+Math.cos(a)*d);uv.push(j/N,i/(rows.length-1));
 let n=i*(N+1)+j;if(i&&j)ix.push(n-N-2,n-N-1,n,n-N-2,n,n-1)
 }}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return mesh(g,geo,c)
}
function jersey(g,i,back){
 let map=texture(256,256,c=>{c.textAlign='center';c.fillStyle='#fff';c.font='1000 153px Arial';if(back){c.font='bold 29px Arial';c.fillText(i===4?'ADAM':i<5?'ADAM FC':team,128,44);c.font='1000 158px Arial';c.fillText(i%5?6+i%5:1,128,189)}
 else{c.font='italic 1000 46px Arial';c.fillText(i<5?'ADAM FC':team,128,138);c.fillStyle='#ffe069';c.beginPath();c.moveTo(169,32);c.lineTo(208,32);c.lineTo(207,57);c.lineTo(188,73);c.lineTo(169,57);c.fill();c.fillStyle='#fff';c.fillRect(50,44,26,6)}});
 let geo=new T.PlaneGeometry(.278,.32,16,8),a=geo.attributes.position;
 for(let n=0;n<a.count;n++){let x=a.getX(n),v=a.getY(n),z=(.143+v*.08)*Math.sqrt(1-(x/(.207+v*.12))**2);a.setZ(n,z+.008+v*.06)}
 let m=mesh(g,geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,.36,back?-.015:.016);if(back)m.rotation.y=pi
}
let shade=texture(128,128,c=>{let grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#00140bd9');grad.addColorStop(1,'#00140b00');c.fillStyle=grad;c.fillRect(0,0,128,128)});
const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
function shadow(g,x,z,w,d){let s=plane(g,shadowMat,x,.012,z,w,d);s.rotation.x=-pi/2;return s}
const profile={ground:0,rules:1,adapt:1,skills:[0,0,0,0],club:0,squad:[0,1,2],awards:0,form:0,world:0,kit:0,hair:0,boots:0,level:0,goals:0,assists:0,wins:0,cups:0,xp:0,drills:0,difficulty:0,aidebug:0,graphics:1,night:0,voice:1,celebration:0,muted:false,cup:null};
try{Object.assign(profile,JSON.parse(localStorage.getItem('adam-pro2')||'{}'))}catch{}
if(profile.squad.length!==3)profile.squad=[0,1,2];function save(){try{localStorage.setItem('adam-pro2',JSON.stringify(profile))}catch{}}
const kitColors=[0x0848d7,0x008273,0x442092],shoeColors=[0xff6418,0xe8ff31,0x101524];
function fabric(shirt,i,team="ROCKETS"){
 let map=texture(1024,512,(c,w,h)=>{
 c.fillStyle='#'+shirt.toString(16).padStart(6,'0');c.fillRect(0,0,w,h);
 for(let j=0;j<32;j++){c.fillStyle=j%2?'#ffffff0c':'#00103411';c.beginPath();c.moveTo(j*32,0);c.lineTo(j*32+16,0);c.lineTo(j*32-55,h);c.lineTo(j*32-71,h);c.fill()}
 for(let j=0;j<16000;j++){c.fillStyle='#ffffff15';c.fillRect(rnd()*w,rnd()*h,1,2)}
 for(let side of [256,768]){c.fillStyle='#f3ffff';c.fillRect(side-9,0,16,h);c.fillRect(side-124,70,246,7);c.fillRect(side-135,84,270,5)}
 c.textAlign='center';c.fillStyle='white';c.font='bold 42px Arial';c.fillText(i===4?'ADAM':i<5?'ADAM FC':team,512,145);c.font='1000 196px Arial';c.fillText(i%5?6+i%5:1,512,319);
 for(let x of [0,1024]){c.font='italic 1000 46px Arial';c.fillText(i<5?'ADAM FC':team,x,240);c.fillStyle='#ffda4a';c.beginPath();c.arc(x+85,148,21,0,7);c.fill();c.fillStyle='white';c.fillRect(x-103,142,34,8)}
 });
 return new T.MeshLambertMaterial({map})
}
function bone(parent,x=0,y=0,z=0){let b=new T.Bone();b.position.set(x,y,z);parent.add(b);return b}
// Bake body surfaces into one weighted mesh, leaving the printed shirt swappable.
function bindPlayer(rig){
 let bones=[],parts=[],pos=[],normal=[],color=[],indices=[],joints=[],weights=[];
 rig.updateMatrixWorld(true);
 rig.traverse(o=>{if(o.isBone)bones.push(o);if(o.isMesh&&!o.material.map)parts.push(o)});
 let v=V();
 for(let part of parts){
 let bone=part.parent,b=bones.indexOf(bone),parent=bones.indexOf(bone.parent),a=part.geometry.attributes,nm=new T.Matrix3().getNormalMatrix(part.matrixWorld),offset=pos.length/3;
 for(let i=0;i<a.position.count;i++){
 v.fromBufferAttribute(a.position,i).applyMatrix4(part.matrixWorld);pos.push(v.x,v.y,v.z);
 let distance=Math.abs(v.y-bone.matrixWorld.elements[13]),w=parent<0||bone.position.y>0||bone.userData.solid?0:.45*Math.max(0,1-distance/.085);
 joints.push(b,Math.max(parent,0),0,0);weights.push(1-w,w,0,0);
 v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();normal.push(v.x,v.y,v.z);
 if(a.color)color.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));else color.push(...part.material.color.toArray())
 }
 for(let k of part.geometry.index.array)indices.push(offset+k);
 bone.remove(part);part.geometry.dispose();part.material.dispose()
 }
 let geo=new T.BufferGeometry();
 for(let [name,data] of [['position',pos],['normal',normal],['color',color],['skinWeight',weights]])geo.setAttribute(name,new T.Float32BufferAttribute(data,name==='skinWeight'?4:3));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));geo.setIndex(indices);
 let player=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.86}));
 rig.add(player);player.bind(new T.Skeleton(bones));player.frustumCulled=false;player.castShadow=true
}
function sculptHead(head,skin,hair,i){
 let jaw=[.064,.072,.068,.061,.069][i%5];
 let face=loft(head,skin,[[-.12,.02,.031,.046],[-.11,.046,.055,.034],[-.085,jaw,.073,.018],[-.055,jaw+.009,.088,.006],[-.029,.083,.095,-.002],[-.007,.081,.091,-.005],[.008,.083,.099,-.007],[.048,.083,.102,-.009],[.086,.069,.083,-.013],[.11,.04,.04,-.014],[.116,0,0]]);
 let a=face.geometry.attributes.position;
 for(let k=0;k<a.count;k++){let x=Math.abs(a.getX(k)),y=a.getY(k);if(a.getZ(k)>.04)a.setZ(k,a.getZ(k)+Math.exp(-((x-.046)**2+(y+.032)**2)/.00032)*.008)}
 face.geometry.computeVertexNormals();
 let style=i===4?profile.hair:i%3,extra=[.012,0,.038][style];
 let cap=loft(head,hair,[[-.056,.055,.031,-.079],[-.016,.086,.075,-.04],[.028,.09,.098,-.018],[.068,.086,.102,-.006],[.112+extra,.069,.081,.003,.008],[.128+extra,.036,.048,0,.01],[.131+extra,0,0,0,.01]]);
 let verts=cap.geometry.attributes.position;for(let k=0;k<verts.count;k++){let z=verts.getZ(k);verts.setY(k,verts.getY(k)+Math.max(0,z)*.18+.004*Math.sin(k*8))}cap.geometry.computeVertexNormals();
 for(let j=0;j<22;j++){
 let angle=j*2.4,r=Math.sqrt(j/22)*.07;
 let curl=mesh(head,new T.IcosahedronGeometry(.022,0),j%4?hair:0x35221c,r*Math.cos(angle),.12+extra-r*.45,.014+r*Math.sin(angle));curl.scale.set(1,style===1?.41:1,1.35)}
 head.face={brows:[],lips:[],mouth:null};
 for(let s of [-1,1]){
 oval(head,skin,s*.081,-.024,-.01,.014,.025,.013);oval(head,0x71382a,s*.091,-.023,-.005,.004,.015,.007);
 oval(head,0xf1dfd3,s*.034,-.008,.081,.014,.005,.005);oval(head,0x2a1b16,s*.034,-.008,.085,.005,.005,.003);
 let brow=bone(head,s*.035,.0045,.084);brow.userData={s,solid:true};oval(brow,hair,0,0,0,.019,.0034,.004);head.face.brows.push(brow)
 }
 loft(head,skin,[[-.05,.014,.008,.091],[-.042,.015,.014,.098],[-.027,.01,.012,.093],[.009,.006,.006,.084]]);
 for(let s of [-1,1]){let lip=bone(head,0,-.066,.0935);lip.userData={s,solid:true};oval(lip,0x8a4336,s*.012,0,0,.0135,.003,.004);head.face.lips.push(lip)}
 let mouth=head.face.mouth=bone(head,0,-.0715,.0915);mouth.userData.solid=true;oval(mouth,0x431512,0,0,0,.0165,.0105,.0045)
}
function athlete(i){
 let blue=i<5,keeper=i%5===0,shirt=keeper?(blue?0xfbaf17:0x12b783):blue?(profile.gold&&profile.level>=2?0xb0760a:kitColors[profile.kit]):0xe2162e,trim=blue?0x96f2ff:0xffd299,pants=keeper?navy:blue?white:0x141c36;
 let skin=[0x874128,0xce8457,0x6f3825,0xf1b584,0xb76d43][(i*3)%5],hair=i===4?[0x221713,0x51301c,0x151318][profile.hair]:i===3?0x704029:0x231916;
 let root=group(),rig=group(root),body=bone(rig,0,.91,0),head=bone(body,0,.711,.042),legs=[],arms=[];
 shadow(root,0,0,1.24,.69);let sh=shadow(root,.33,-.28,1.65,.51);sh.rotation.z=.69;
 loft(body,fabric(shirt,i),[[.015,.15,.105],[.045,.178,.12],[.082,.165,.112],[.102,.172,.12],[.185,.154,.109],[.26,.172,.12],[.37,.199,.13,.013],[.46,.21,.136,.015],[.5,.217,.105],[.538,.177,.087],[.568,.07,.061],[.57,.01,.01]]);
 
 loft(body,skin,[[.54,.073,.07],[.605,.057,.063,.02],[.68,.066,.065,.04]]);
 loft(body,trim,[[.545,.134,.099],[.563,.113,.081],[.581,.074,.07]]);
 sculptHead(head,skin,hair,i);
 loft(body,pants,[[-.103,.15,.097],[-.066,.189,.135],[.008,.182,.129],[.044,.163,.115]]);
 for(let s of [-1,1]){
 let thigh=bone(rig,.091*s,.916,0);thigh.rotation.order='ZYX';let shin=bone(thigh,0,-.437,0),foot=bone(shin,0,-.405,0);
 loft(thigh,skin,[[-.465,.04,.044],[-.433,.063,.069,.009],[-.379,.067,.071],[-.27,.081,.093],[-.13,.095,.109],[0,.082,.086]]);
 loft(thigh,pants,[[-.28,.093,.111],[-.245,.095,.108],[-.178,.097,.115],[-.06,.1,.13],[.012,.083,.121],[.04,.031,.043]]);
 loft(thigh,shirt,[[-.267,.094,.112],[-.251,.097,.112]]);
 oval(thigh,skin,0,-.436,0,.062,.066,.072);
 loft(shin,shirt,[[-.431,.039,.044],[-.37,.041,.046],[-.295,.042,.05,-.006],[-.184,.059,.069,-.019],[-.12,.062,.067,-.015],[-.058,.058,.059]]);
 loft(shin,skin,[[-.07,.056,.058],[0,.062,.068]]);
 loft(shin,white,[[-.105,.064,.068,-.01],[-.087,.063,.065,-.009]]);
 oval(foot,i===4?shoeColors[profile.boots]:i%2?0x142136:0xff5b11,0,-.013,.055,.061,.054,.139);
 oval(foot,navy,0,-.048,.056,.063,.019,.137);
 for(let j of [-1,1])for(let k=0;k<3;k++){box(foot,0xcdcfcf,j*.032,-.064,-.011+.064*k,.014,.017,.015);box(foot,white,j*.057,-.012,.03+k*.023,.006,.048,.009).rotation.x=.4}
 for(let k=0;k<3;k++)box(foot,white,0,.039,.053+.019*k,.064,.006,.007);
 let upper=bone(body,s*.205,.487,0),lower=bone(upper,0,-.296,0);
 upper.rotation.z=s*.13;
 oval(upper,shirt,0,0,0,.079,.072,.091);
 loft(upper,skin,[[-.31,.045,.045],[-.217,.055,.061],[-.157,.061,.067],[0,.063,.065]]);
 loft(upper,shirt,[[-.17,.071,.082],[-.1,.075,.084],[0,.08,.09],[.04,.064,.069]]);
 loft(upper,trim,[[-.171,.073,.084],[-.152,.075,.085]]);
 loft(lower,skin,[[-.257,.029,.03],[-.18,.035,.039],[-.092,.047,.052],[-.05,.05,.054],[0,.044,.044]]);
 oval(lower,skin,0,0,0,.046,.047,.046);
 oval(lower,keeper?white:skin,0,-.288,.005,.033,.046,.043);for(let j=0;j<4;j++)oval(lower,keeper?white:skin,0,-.329+.006*Math.abs(j-1),-.025+j*.019,.019,.035,.012);oval(lower,skin,-s*.02,-.296,.046,.017,.036,.015);
 if(i===4&&s===-1){
 let band=loft(upper,new T.MeshLambertMaterial({map:texture(8,8,c=>{c.fillStyle='#ffd600';c.fillRect(0,0,8,8)})}),[[-.145,.077,.088],[-.086,.078,.089]]);
 band.name='captain';
 }
 for(let j=0;j<3;j++)box(thigh,shirt,s*.095,-.172,-.022+j*.022,.009,.166,.011);
 for(let part of [thigh,shin,foot,upper,lower])batch(part);
 legs.push({thigh,shin,foot,s});arms.push({upper,lower,s})
 }
 batch(body);batch(head);
 bindPlayer(rig);
 let stature=[1.068,1.026,.986,1.011,1.02,1.072,1.047,1.014,.974,1.038][i];rig.scale.set([1.05,1.075,.945,.968,1,1.08,1.086,.977,.944,1.028][i],stature,stature);
 rig.traverse(m=>{if(m.isMesh)m.castShadow=true});
 return {root,rig,body,head,legs,arms,i,x:0,z:0,angle:blue?pi/2:-pi/2,speed:0,phase:0,kick:0}
}
const players=Array.from({length:10},(_,i)=>athlete(i));
function pose(p,t,dt){
 let k=0,f=sat((entry>0?WALK:p.gait||0)/5.6),u=p.phase,breath=Math.sin(t*2.7+p.i);
 p.root.position.set(p.x,0,p.z);p.rig.rotation.y=p.angle;p.body.rotation.x=.06+f*.22+.014*breath-k*.12;p.body.rotation.y=.16*Math.sin(u)*f;
 p.head.rotation.x=-p.body.rotation.x*.7;p.head.rotation.y=breath*.12+clamp(Math.sin(Math.atan2(ball.x-p.x,ball.z-p.z)-p.angle),-.42,.42)*.7;
 p.rig.position.y=.003*breath+f*(-.045-.018*Math.cos(2*u))+(p.jump||0);
 p.rig.rotation.z=0;p.rig.rotation.x=0;p.body.rotation.z=.035*f*Math.cos(u);
 p.rig.position.x=p.rig.position.z=0;
 let ready=p.i%5===0&&!p.carry&&!p.anim?.hit;if(ready)p.rig.position.y-=.075;
 for(let {s,thigh,shin,foot} of p.legs){
 gait(p,{s,thigh,shin,foot},f,u);
 }
 for(let {s,upper,lower} of p.arms){upper.rotation.x=.21+f*(.38-.66*Math.sin(u)*s)+.04*breath;upper.rotation.z=s*(.17+f*.13+k*.53);lower.rotation.x=-.34-f*(.94+.2*s*Math.cos(u));lower.rotation.z=-s*.09;lower.rotation.y=s*.11*Math.sin(t*3)}
 if(ready){p.body.rotation.x+=.23;for(let a of p.arms)a.upper.rotation.z=a.s*.68}
 if(p.jump>0){p.body.rotation.x-=p.jump*.68;for(let a of p.arms)a.upper.rotation.z=a.s*1.22}
 for(let a of p.arms)a.lower.rotation.y+=.13*Math.sin(u)*f;
 let dive=Math.sin(pi*(p.dive||0)/.74),slide=Math.sin(pi*(p.slide||0)/.52);
 if(dive>0){
 let v=1-p.dive/.74,reach=key(v,[0,0,.105,.16,.4,1,.68,1,1,0]),height=p.keeperH||.1;
 let roll=key(v,[0,0,.1,.08,.4,1.21,.66,1.49,.82,.85,1,0])*(1-.21*height);
 p.rig.rotation.z=roll*p.side;
 p.rig.position.y=key(v,[0,0,.09,-.11,.38,.14+height*.39,.66,.18,.83,-.1,1,0]);
 for(let arm of p.arms){arm.upper.rotation.z=arm.s*(.49+2.39*reach);arm.lower.rotation.x=-.34;arm.upper.rotation.x=-.28}
 for(let l of p.legs){l.shin.rotation.x=.32+reach*(l.s===p.side?.67:.27);l.thigh.rotation.x=-.26*reach}
 }
 if(slide>0){p.rig.position.y-=.62*slide;p.body.rotation.x=-.71*slide;for(let l of p.legs){l.thigh.rotation.x=-1.38*slide;l.shin.rotation.x=l.s===1?.11:1.02}}
 if(p.trick>0)p.rig.rotation.y+=2*pi*smooth(p.trick/.48);
 if(p.carry&&!dive){for(let a of p.arms){a.upper.rotation.z=a.s*.03;a.upper.rotation.x=-.44;a.lower.rotation.x=-1.65}}
 motionLayer(p,t);express(p,t,dt);
 if(p.cheer){let jump=Math.max(0,Math.sin(t*8));p.rig.position.y=.33*jump;for(let a of p.arms){a.upper.rotation.z=a.s*(profile.celebration?1.52:2.53);a.lower.rotation.x=-.18}if(profile.celebration&&!showCup)p.rig.rotation.y+=t*3.5;if(showCup){p.rig.position.y=0;p.rig.rotation.y=0;for(let a of p.arms){a.upper.rotation.z=a.s*2.92;a.lower.rotation.x=-.42}}}
}
let football=group();oval(football,white,0,0,0,.136,.136,.136);
let verts=new T.IcosahedronGeometry(.137,0).attributes.position;
let unique=new Set();for(let i=0;i<verts.count;i++){
 let v=V().fromBufferAttribute(verts,i);if(unique.has(v.toArray().join()))continue;unique.add(v.toArray().join());let patch=mesh(football,new T.CircleGeometry(.042,5),navy,v.x,v.y,v.z);patch.lookAt(v.clone().multiplyScalar(2))}
batch(football);
let ballShadow=shadow(scene,0,0,.55,.37);
