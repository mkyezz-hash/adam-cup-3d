'use strict';
const T=THREE,$=s=>document.getElementById(s),pi=Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),hyp=Math.hypot;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.04,170),renderer=new T.WebGLRenderer({canvas:$('field'),antialias:true,alpha:false,powerPreference:'high-performance'});
let quality=1;function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,[1,1.6,2][quality],Math.sqrt([840000,1750000,3100000][quality]/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)}
resize();addEventListener('resize',resize);
let seed=77;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const V=(...args)=>new T.Vector3(...args),group=(parent=scene,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
const materials=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,12),tube=new T.CylinderGeometry(1,1,1,14);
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
 let p=[],n=[],colors=[],shine=[],ind=[],tmp=V();
 for(let m of parts){m.updateMatrix();let a=m.geometry.attributes,normal=new T.Matrix3().getNormalMatrix(m.matrix),offset=p.length/3;
 for(let i=0;i<a.position.count;i++){tmp.fromBufferAttribute(a.position,i).applyMatrix4(m.matrix);p.push(tmp.x,tmp.y,tmp.z);tmp.fromBufferAttribute(a.normal,i).applyMatrix3(normal).normalize();n.push(tmp.x,tmp.y,tmp.z);let c=m.material.color;if(a.color)colors.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));else colors.push(c.r,c.g,c.b);shine.push(a.gloss?a.gloss.getX(i):m.material.userData.gloss||0)}
 if(m.geometry.index)for(let k of m.geometry.index.array)ind.push(offset+k);else for(let i=0;i<a.position.count;i++)ind.push(offset+i);g.remove(m)}
 let geo=new T.BufferGeometry();for(let [key,data] of [['position',p],['normal',n],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3));geo.setAttribute('gloss',new T.Float32BufferAttribute(shine,1));geo.setIndex(ind);mesh(g,geo,new T.MeshLambertMaterial({vertexColors:true}))
}
scene.background=new T.Color(0x91bee9);scene.fog=new T.FogExp2(0xc2dbf9,.009);
let hemi=new T.HemisphereLight(0xe6f0ff,0x7d9468,1.25);scene.add(hemi);
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
let sun=new T.DirectionalLight(0xfff3df,2.03);sun.position.set(-8,15,7);scene.add(sun);
let rim=new T.DirectionalLight(0xc1daff,1.2);rim.position.set(1,4,-9);scene.add(rim);
let grass=texture(1024,640,(c,w,h)=>{
 let img=c.createImageData(w,h),a=img.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let k=4*(j*w+i),f=.97+.045*Math.sin(i/31+j/17)*Math.sin(j/43-i/77)+.03*Math.sin(i/9.3)*Math.sin(j/7.1)+(rnd()-.5)*.05;
 a[k]=74*f;a[k+1]=121*f;a[k+2]=54*f;a[k+3]=255}
 c.putImageData(img,0,0);
 for(let side of [-1,1])for(let i=0;i<5200;i++){let x=512+side*(436-rnd()**2*62),y=320+(rnd()+rnd()-1)*76;c.fillStyle='#a98a5215';c.fillRect(x,y,2,1.5)}
 for(let i=0;i<900;i++){let x=512+(rnd()+rnd()-1)*90,y=320+(rnd()+rnd()-1)*70;c.fillStyle='#a98a520c';c.fillRect(x,y,2,1.5)}
 let fade=c.createLinearGradient(0,0,0,h);fade.addColorStop(0,'#04140a90');fade.addColorStop(.14,'#04140a00');fade.addColorStop(.86,'#04140a00');fade.addColorStop(1,'#04140a88');c.fillStyle=fade;c.fillRect(0,0,w,h)
});
let blades=texture(512,512,(c,w,h)=>{
 c.fillStyle='#7c7c7c';c.fillRect(0,0,w,h);
 for(let i=0;i<15000;i++){let x=rnd()*w,y=rnd()*h,dx=(rnd()-.5)*9,dy=-5-rnd()*12,g=~~(70+rnd()*125);c.strokeStyle='rgba('+g+','+g+','+~~(g*.86)+',.55)';c.lineWidth=.8+rnd()*1.1;
 for(let ox of [0,x<12?w:x>w-12?-w:0])for(let oy of [0,y<20?h:0]){c.beginPath();c.moveTo(x+ox,y+oy);c.quadraticCurveTo(x+ox+dx*.2,y+oy+dy*.6,x+ox+dx,y+oy+dy);c.stroke();if(!ox&&!oy)continue}}
});blades.colorSpace=T.NoColorSpace;blades.wrapS=blades.wrapT=T.RepeatWrapping;blades.anisotropy=8;
const wet={value:0},turfMat=new T.MeshLambertMaterial({map:grass});
turfMat.onBeforeCompile=s=>{
 s.uniforms.blades={value:blades};s.uniforms.wet=wet;
 s.fragmentShader='uniform sampler2D blades;uniform float wet;float ring(vec2 p,vec2 b){vec2 q=abs(p)-b;return abs(length(max(q,0.))+min(max(q.x,q.y),0.));}\n'+s.fragmentShader
 .replace('#include <map_fragment>',`#include <map_fragment>
 vec2 P=(vMapUv-.5)*vec2(64.,40.),Q=abs(P);vec2 H=vec2(Q.x,P.y);
 vec3 fine=texture2D(blades,P*.62).rgb,wide=texture2D(blades,P.yx*.171+.31).rgb;
 float away=clamp(length(vViewPosition)/26.,0.,1.);
 diffuseColor.rgb*=mix(fine*2.05,vec3(1.),away*.45)*(.72+wide*.57);
 vec2 mow=smoothstep(-.12,.12,sin(P*vec2(1.,.7854)));float inside=step(Q.x,28.)*step(Q.y,15.5);
 diffuseColor.rgb*=1.+inside*((mow.x-.5)*.2+(mow.y-.5)*.07);diffuseColor.r*=1.+inside*(mow.x-.5)*.1;
 float D=min(ring(P,vec2(28.,15.5)),Q.y<15.5?Q.x:9.);
 D=min(D,abs(length(P)-5.));D=min(D,max(length(P)-.08,0.));
 D=min(D,ring(H-vec2(22.75,0.),vec2(5.25,9.5)));D=min(D,ring(H-vec2(26.4,0.),vec2(1.6,5.)));
 D=min(D,max(length(H-vec2(19.4,0.))-.07,0.));if(H.x<17.5)D=min(D,abs(length(H-vec2(19.4,0.))-3.4));
 if(Q.x<28.&&Q.y<15.5)D=min(D,abs(length(Q-vec2(28.,15.5))-.9));
 float soft=max(length(fwidth(P))*.7,.008),chalk=(1.-smoothstep(.052-soft,.052+soft,D))*min(1.,.052/soft*1.6);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.84)*(.7+fine.r*.6),chalk*.93);
 diffuseColor.rgb*=1.-wet*.24;`)
 .replace('#include <opaque_fragment>',`float glance=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);
 outgoingLight+=wet*glance*vec3(.13,.155,.18)*(.2+fine.g*1.6);
 #include <opaque_fragment>`)
};
const turf=plane(scene,turfMat,0,0,0,64,40);turf.receiveShadow=true;turf.rotation.x=-pi/2;
const stands=group(),white=0xf7f8ff,navy=0x102037;
box(stands,navy,0,-.14,0,116,.22,100);
let nets=[],spectators=[],banners=[],lamps=[];function lineSet(g,lines,color,opacity=1){let o=new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial({color,transparent:opacity<1,opacity}));g.add(o);nets.push([o,o.geometry.attributes.position.array.slice()])}
for(let s of [-1,1]){
 let l=[];for(let z of [-3.25,3.25]){shape(stands,tube,white,HL*s,1.22,z,.06,2.44,.06);box(stands,white,(HL+1.4)*s,1.22,z,.05,2.44,.05);
 for(let i=0;i<=10;i++)l.push(V(s*(HL+i*.14),0,z),V(s*(HL+i*.14),2.44,z));
 for(let i=0;i<=17;i++)l.push(V(HL*s,i*.143,z),V((HL+1.4)*s,i*.143,z))}
 shape(stands,tube,white,HL*s,2.44,0,.06,6.62,.06).rotation.x=pi/2;box(stands,white,(HL+1.4)*s,2.44,0,.05,.05,6.5);
 for(let i=0;i<=46;i++){let z=i*6.5/46-3.25;l.push(V(HL*s,2.44,z),V((HL+1.4)*s,2.44,z),V((HL+1.4)*s,2.44,z),V((HL+1.4)*s,0,z))}
 for(let i=0;i<=17;i++)l.push(V((HL+1.4)*s,i*.143,-3.25),V((HL+1.4)*s,i*.143,3.25));
 for(let i=0;i<=10;i++)l.push(V(s*(HL+i*.14),2.44,-3.25),V(s*(HL+i*.14),2.44,3.25));
 lineSet(scene,l,0xffffff,.63);
 for(let t of [-1,1]){box(stands,white,(HL+.07)*s,.69,(HW+.07)*t,.03,1.38,.03);box(stands,0xffc826,(HL+.24)*s,1.26,(HW+.07)*t,.36,.25,.035)}
}
const flagMaps=[0,1,2].map(()=>texture(256,128,()=>{})),flagMats=flagMaps.map(flat);
function paintFlag(k,color,text,ink){let c=flagMaps[k].image.getContext('2d'),hex=n=>'#'+n.toString(16).padStart(6,'0');c.fillStyle=hex(color);c.fillRect(0,0,256,128);c.fillStyle=ink===undefined?inkOn(color):hex(ink);c.textAlign='center';c.font='italic 900 58px Arial';c.fillText(text,128,85,226);c.fillRect(0,8,256,6);c.fillRect(0,114,256,6);flagMaps[k].needsUpdate=true}
const banner=flat(texture(2048,128,(c,w,h)=>{c.fillStyle='#091d45';c.fillRect(0,0,w,h);c.font='italic 1000 78px Arial';c.fillStyle='#bcff37';c.fillText('ADAM CUP   ///',50,93);c.fillStyle='white';c.fillText('PLAY TOGETHER',695,93);c.fillStyle='#2965f8';c.fillRect(1450,0,600,h);c.fillStyle='white';c.fillText('ADAM FC',1530,93)}));
const crowd=flat(texture(1024,512,(c,w,h)=>{
 c.fillStyle='#0a1424';c.fillRect(0,0,w,h);
 for(let r=0;r<12;r++){let y=r*h/12;c.fillStyle='#1c2a3e';c.fillRect(0,y+30,w,5);for(let i=0;i<64;i++){c.fillStyle=i%21<1?'#26364d':rnd()<.5?'#16377c':'#122d69';c.fillRect(i*16+2,y+10,12,20)}}
}));
let lamp=flat(texture(1024,64,(c,w,h)=>{c.fillStyle='#061932';c.fillRect(0,0,w,h);c.fillStyle='#f3ffff';for(let i=0;i<32;i++)for(let j=0;j<2;j++)c.fillRect(32*i,32*j,27,25)}));
for(let i=0;i<4;i++){
 if(i===2)continue;let side=group();side.rotation.y=i*pi/2;side.position.set(i===1?-26-EX:i===3?26+EX:0,0,i===0?-16-EZ:i===2?16+EZ:0);
 let len=i%2?47:70;
 for(let j=-4;j<=4;j++){
 let pole=group(side,j*5.1,2.6+Math.abs(j%2)*1.2,-1.8-Math.abs(j%2)*1.3);box(pole,0xabbdce,0,0,0,.037,2.6,.037);
 let flag=plane(pole,banner,1,.73,0,2,1.05);flag.geometry=new T.PlaneGeometry(2,1.05,10,2);flag.material=flagMats[j%3===0?2:Math.abs(j)%2];banners.push([flag,pole,j])}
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
function sealed(geo,N){let n=geo.attributes.normal;for(let k=0;k+N<n.count;k+=N+1){let v=V().fromBufferAttribute(n,k).add(V().fromBufferAttribute(n,k+N)).normalize();n.setXYZ(k,v.x,v.y,v.z);n.setXYZ(k+N,v.x,v.y,v.z)}return geo}
function loft(g,c,rows,fold=0,N=20){
 let p=[],ix=[],uv=[];
 for(let i=0;i<rows.length;i++){
 let [y,w,d,z=0,x=0]=rows[i];
 for(let j=0;j<=N;j++){
 let a=j*2*pi/N,ease=1+fold*(Math.sin(a*5+i*1.7)+.6*Math.sin(a*8-i*2.3));p.push(x+Math.sin(a)*w*ease,y,z+Math.cos(a)*d*ease);uv.push(j/N,i/(rows.length-1));
 let n=i*(N+1)+j;if(i&&j)ix.push(n-N-2,n-N-1,n,n-N-2,n,n-1)
 }}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();sealed(geo,N);return mesh(g,geo,c)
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
const profile={ground:0,rules:1,adapt:1,skills:[0,0,0,0],club:0,squad:[0,1,2],awards:0,form:0,world:0,kit:0,hair:0,boots:0,level:0,goals:0,assists:0,wins:0,cups:0,xp:0,drills:0,difficulty:0,aidebug:0,graphics:1,night:0,weather:0,celebration:0,solo:0,tire:1,intro:1,tips:0,skin:4,eyes:0,glasses:0,tall:1,muted:false,cup:null,team:null,tours:{cl:null,wc:null},titles:{cl:0,wc:0}};
try{Object.assign(profile,JSON.parse(localStorage.getItem('adam-pro2')||'{}'))}catch{}
if(!(profile.hue>=0))profile.hue=profile.hair===1?1:0; // hair colour used to come with the style
if(!Array.isArray(profile.squad)||profile.squad.length!==3)profile.squad=[0,1,2];
profile.team=checkTeam(profile.team);profile.tours={cl:null,wc:null,...profile.tours};profile.titles={cl:0,wc:0,...profile.titles};function save(){try{localStorage.setItem('adam-pro2',JSON.stringify(profile))}catch{}}
const skinTones=[0xf3ae8c,0xd3885f,0xb76d43,0x874128,0x6f3825],hairTones=[0x221713,0x51301c,0xb98a45,0x8a3b1c],eyeTones=[0x3a2114,0x54714f,0x3c6c9c],glassTones=[0,0x15181f,0x1f5fe0,0xd8283a];
const kitColors=[0x0848d7,0x008273,0x442092,0xc41a2b,0x1b1f2b,0xd8488f],shoeColors=[0xff6418,0xe8ff31,0x101524];
const creases=texture(512,256,(c,w,h)=>{
 c.fillStyle='#808080';c.fillRect(0,0,w,h);c.filter='blur(5px)';
 for(let i=0;i<70;i++){let x=rnd()*w,y=h*(.1+rnd()*.9),l=40+rnd()*90,tilt=(rnd()-.5)*50+(x%256<128?24:-24);c.strokeStyle=rnd()<.5?'#ffffff5c':'#0000005c';c.lineWidth=5+rnd()*8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+tilt,y-l*.4,x+tilt*.4,y-l);c.stroke()}
 c.filter='none';for(let j=0;j<h;j+=2){c.fillStyle='#00000012';c.fillRect(0,j,w,1)}
});creases.colorSpace=T.NoColorSpace;
function fabric(shirt,i,team="ROCKETS"){
 let ink=i>9?'#15181f':i<5&&kitNow().ink||inkOn(shirt),mine=i<5?us().toUpperCase():team;
 let map=texture(1024,512,(c,w,h)=>{
 c.fillStyle='#'+shirt.toString(16).padStart(6,'0');c.fillRect(0,0,w,h);
 for(let j=0;j<32;j++){c.fillStyle=j%2?'#ffffff0c':'#00103411';c.beginPath();c.moveTo(j*32,0);c.lineTo(j*32+16,0);c.lineTo(j*32-55,h);c.lineTo(j*32-71,h);c.fill()}
 for(let j=0;j<16000;j++){c.fillStyle='#ffffff15';c.fillRect(rnd()*w,rnd()*h,1,2)}
 for(let side of [256,768]){c.fillStyle=ink==='#ffffff'?'#f3ffff':ink;c.fillRect(side-9,0,16,h);c.fillRect(side-124,70,246,7);c.fillRect(side-135,84,270,5)}
 c.textAlign='center';c.fillStyle=ink;c.font='bold 42px Arial';if(i>9){c.fillText('LAYLA',512,145);c.font='1000 70px Arial';c.fillText('REFEREE',512,245,250);return}c.fillText(i<5?mateName(i).toUpperCase():team,512,145,250);c.font='1000 196px Arial';c.fillText(shirtOf(i),512,319,235);
 for(let x of [0,1024]){c.font='italic 1000 46px Arial';c.fillStyle=ink;c.fillText(mine,x,240,250);c.fillStyle='#ffda4a';c.beginPath();c.arc(x+85,148,21,0,7);c.fill();c.fillStyle=ink;c.fillRect(x-103,142,34,8)}
 });
 return new T.MeshStandardMaterial({map,roughness:.82,bumpMap:creases,bumpScale:2.2,envMapIntensity:.7})
}
function bone(parent,x=0,y=0,z=0){let b=new T.Bone();b.position.set(x,y,z);parent.add(b);return b}
// Bake body surfaces into one weighted mesh, leaving the printed shirt swappable.
function bindPlayer(rig){
 let bones=[],parts=[],pos=[],normal=[],color=[],shine=[],indices=[],joints=[],weights=[];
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
 if(a.color)color.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));else color.push(...part.material.color.toArray());shine.push(a.gloss?a.gloss.getX(i):part.material.userData.gloss||0)
 }
 for(let k of part.geometry.index.array)indices.push(offset+k);
 bone.remove(part);part.geometry.dispose();part.material.dispose()
 }
 let geo=new T.BufferGeometry();
 for(let [name,data] of [['position',pos],['normal',normal],['color',color],['skinWeight',weights],['gloss',shine]])geo.setAttribute(name,new T.Float32BufferAttribute(data,name==='skinWeight'?4:name==='gloss'?1:3));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));geo.setIndex(indices);
 let coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,envMapIntensity:.7});
 coat.onBeforeCompile=s=>{
 s.vertexShader='attribute float gloss;varying float vGloss;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGloss=gloss;');
 s.fragmentShader='varying float vGloss;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.88,.42,clamp(vGloss,0.,1.));')};
 coat.customProgramCacheKey=()=>'coat';
 let player=new T.SkinnedMesh(geo,coat);
 rig.add(player);player.bind(new T.Skeleton(bones));player.frustumCulled=false;player.castShadow=true
}
// One continuous face: skull, brow, nose, lips, jaw and a haircut that fades into the skin.
const ramp=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},bump=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2));
function along(table,x){
 let k=1;while(k<table.length-1&&x>table[k][0])k++;let q=table[k-1],w=table[k],o=table[k-2]||q,e=table[k+1]||w,l=w[0]-q[0],t=clamp((x-q[0])/l,0,1),t2=t*t,t3=t2*t;
 return q.slice(1).map((v,n)=>{let i=n+1,m0=(w[i]-o[i])/(w[0]-o[0])*l,m1=(e[i]-q[i])/(e[0]-q[0])*l;return v*(2*t3-3*t2+1)+m0*(t3-2*t2+t)+w[i]*(3*t2-2*t3)+m1*(t3-t2)})
}
function sculptHead(head,skin,hair,i,lady=false){
 let wide=[1,1.05,.97,.95,1.02][i%5],nose=[1.12,.92,1.18,.88,1.02][i%5],full=[1.25,.85,1.3,.8,1.05][i%5],beard=[.5,.75,.15,.35,0][i%5],style=lady?0:i===4?profile.hair:i%3,thick=lady?.0105:[.0085,.005,.019,.036][style],kid=!lady&&i===4,E=kid?1.2:1;if(kid){wide=1.06;nose=.78;full=.95;beard=0;head.scale.setScalar(1.09)}
 if(lady){wide=.945;nose=.8;full=1.35;beard=0}
 const tone=skin.color,mane=hair.color;
 // y, half width, front depth, back depth
 const skull=[[-.124,.012,.05,-.01],[-.115,.034,.077,.0],[-.1,.047,.085,.022],[-.078,.058,.087,.05],[-.05,.0665,.0885,.074],[-.02,.072,.091,.09],[.012,.0755,.095,.099],[.035,.077,.0955,.101]];
 const hairline=[[0,.066],[.5,.064],[.85,.05],[1.12,.012],[1.35,-.014],[1.5,.006],[1.75,.004],[2.05,-.03],[pi,-.052]];
 function surf(a,y){
 let w,f,b;if(y<=.035)[w,f,b]=along(skull,y);else{let r=Math.sqrt(Math.max(0,1-((y-.035)/.0935)**2));w=.077*r;f=.0955*r;b=.101*r}
 w*=wide;if(kid){w*=1+.035*bump(0,y,0,-.045,1,.03)-.1*ramp(-.06,-.115,y)}if(lady){w*=1-.13*ramp(-.02,-.095,y);f*=1-.03*ramp(-.05,-.1,y)}let s=Math.sin(a),c=Math.cos(a),x=w*s,z=c>0?f*Math.pow(c,.86):b*c,X=Math.abs(x),front=ramp(.12,.5,c);
 let bridge=ramp(.012,-.038,y)*(1-ramp(-.0435,-.049,y)),d=
 -.0115*bump(X,y,.031,-.004,.0165,.0105)+(lady||kid?.001:.0045)*bump(X,y,.03,.0135,.021,.0065)
 +(lady||kid?.0025+.0135*bridge:.004+.0175*bridge)*Math.exp(-((x/(.0072+.0045*bridge*nose))**2))*(y<.014&&y>-.05?1:0)*ramp(.014,.0,y)
 +.0075*bump(X,y,.0118*nose,-.0385,.0052,.0055)
 +.0052*full*bump(X,y,0,-.0592,.0175,.0038)+.0068*full*bump(X,y,0,-.0695,.0155,.0046)-.0045*bump(X,y,0,-.0645,.02,.0016)-.0035*bump(X,y,0,-.0785,.018,.0045)
 +.0062*bump(X,y,0,-.099,.017,.0105)+.005*bump(X,y,.048,kid?-.036:-.026,.015,.013)-(kid?0:.0035)*bump(X,y,.046,-.06,.013,.016)-.0018*bump(X,y,0,-.0525,.0028,.004);
 z+=d*front;
 let line=along(hairline,Math.abs(a))[0],m=ramp(line-.003,line+.0065,y),top=ramp(.015,.07,y),t=m*thick*(style===3?.2+.8*top:.35+.65*top)*(1+(style>1?.3:.14)*Math.sin(a*31+y*620)*Math.sin(y*410-a*17));
 let n=Math.hypot(x/w||0,(y-.02)/.11,z/f||0)||1;if(m>0){x*=1+t/.08;z*=1+t/.095;y+=t*top*1.05+(style===1?.0035*ramp(.07,.1,y)*front:0)}
 return{x,y,z,m,top,front}
 }
 let rows=[];for(let y=-.124;y<.033;y+=.0043)rows.push(y);for(let k=0;k<=13;k++)rows.push(.035+.0935*Math.sin(k/13*pi/2));
 const N=50;let p=[],col=[],ix=[],gl=[],C=new T.Color(),lip=tone.clone().lerp(new T.Color(lady?0xc2455a:0x9a3f3a),lady?.72:.5).multiplyScalar(.9);
 for(let r=0;r<rows.length;r++)for(let j=0;j<=N;j++){
 let t=j/N*2-1,a=Math.sign(t)*Math.pow(Math.abs(t),1.42)*pi,q=surf(a,rows[r]),X=Math.abs(q.x),y=rows[r];p.push(q.x,q.y,q.z);
 let f=q.front,shade=1-(kid?.12:.3)*f*bump(X,y,.031,-.001,.015,.009)-(kid?.07:.18)*f*bump(X,y,.016,-.045,.006,.004)-.26*ramp(-.1,-.122,y)-.12*f*bump(X,y,0,-.079,.02,.004)+.07*f*bump(X,y,0,-.03,.008,.018)+.05*f*bump(X,y,0,.04,.04,.018);
 C.copy(tone).multiplyScalar(shade);C.r*=1+.07*f*bump(X,y,.045,-.032,.016,.014);
 C.lerp(lip,f*Math.min(1,1.5*(bump(X,y,0,-.0592,.0185,.0036)+bump(X,y,0,-.0695,.0165,.0042))));
 C.multiplyScalar(1-.5*f*bump(X,y,0,-.0645,.021,.0014));
 C.lerp(mane,beard*.62*ramp(-.045,-.062,y+.25*Math.max(0,.03-X)*(y>-.075?-1:0))*ramp(.98,.8,Math.abs(a)/2)*(1-Math.min(1,1.6*bump(X,y,0,-.0645,.021,.008))));
 let cover=q.m*(style>1||lady?.97:.62+.36*ramp(-.01,.05,y));C.lerp(mane,cover);if(q.m>.5)C.multiplyScalar(.82+.36*(Math.sin(j*7.7+r*13.1)*.5+.5));
 col.push(C.r,C.g,C.b);gl.push(.62*(1-q.m)+.25*q.m);if(r&&j){let n=r*(N+1)+j;ix.push(n-N-2,n-N-1,n,n-N-2,n,n-1)}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setAttribute('gloss',new T.Float32BufferAttribute(gl,1));geo.setIndex(ix);geo.computeVertexNormals();sealed(geo,N);
 mesh(head,geo,new T.MeshLambertMaterial({vertexColors:true}));
 if(style>1){let curl=new T.SphereGeometry(1,6,4);for(let j=0;j<170;j++){let y=.03+.0965*Math.sqrt(1-((j+.5)/170)),q=surf((j*2.39996)%(2*pi)-pi,y);if(q.m<.9)continue;let k=(.0105+.004*rnd())*(style===3?1.5:1);mesh(head,curl,hair,q.x*.97,q.y-.004,q.z*.97).scale.set(k,k,k)}}
 head.face={brows:[],lips:[],lids:[],mouth:null};
 let ear=new T.MeshLambertMaterial({color:tone.clone().multiplyScalar(.93)}),hollow=new T.MeshLambertMaterial({color:tone.clone().multiplyScalar(.55)}),eyeWhite=new T.MeshLambertMaterial({color:0xe9e2dc}),iris=new T.MeshLambertMaterial({color:kid?eyeTones[profile.eyes]:i===3||i===8?0x54714f:0x3a2114}),black=new T.MeshLambertMaterial({color:0x080605}),lidSkin=new T.MeshLambertMaterial({color:tone.clone().multiplyScalar(.84)}),lash=new T.MeshLambertMaterial({color:0x17100d}),lipSkin=new T.MeshLambertMaterial({color:lip});
 ear.userData.gloss=lidSkin.userData.gloss=.5;eyeWhite.userData.gloss=iris.userData.gloss=black.userData.gloss=1;lipSkin.userData.gloss=.8;
 const at=(x,y)=>{let lo=0,hi=1.4;for(let k=0;k<14;k++){let m=(lo+hi)/2;surf(m,y).x<x?lo=m:hi=m}return surf(lo,y).z};
 for(let s of [-1,1]){
 let e=oval(head,ear,s*.0795*wide,-.013,-.008,.0075,.0265,.0145);e.rotation.set(-.12,s*.42,s*.1);let h=oval(head,hollow,s*.0845*wide,-.011,-.001,.0042,.016,.0072);h.rotation.set(-.12,s*.42,s*.1);oval(head,ear,s*.0855*wide,-.012,.0065,.004,.009,.0045);
 let z=at(.031,-.004)-.0065;
 oval(head,eyeWhite,s*.031,-.004,z,.0125*E,.0115*E,.0125);oval(head,iris,s*.0305,-.004,z+.0094,.0062*E,.0062*E,.0036);oval(head,black,s*.0305,-.004,z+.0122,.0027*E,.0027*E,.0012);oval(head,eyeWhite,s*.0305+.0018,-.002,z+.0129,.0009*E,.0009*E,.0006);
 let lid=bone(head,s*.031,-.004,z);lid.userData={s,solid:true};let shell=new T.SphereGeometry(.0139*(kid?1.08:1),14,7,0,pi*2,0,pi*.5);mesh(lid,shell,lidSkin).rotation.x=-.2;let rim=mesh(lid,new T.TorusGeometry(lady?.0143:.0139,lady?.0014:.0006,4,20,pi),lash);rim.rotation.x=pi/2-.2;head.face.lids.push(lid);
 let low=mesh(head,new T.SphereGeometry(.0137,14,5,0,pi*2,pi*.68,pi*.32),lidSkin,s*.031,-.004,z);low.rotation.x=-.1;
 let brow=bone(head,s*.033,.0125,at(.033,.0125)+.0005);brow.userData={s,solid:true};let arc=mesh(brow,new T.TorusGeometry(.026,lady?.0016:kid?.0021:.003,6,12,1.1),hair,0,-.0245,-.002);arc.rotation.set(-.08,s*.3,pi/2-.58);arc.scale.set(1,1,1.3);head.face.brows.push(brow);
 oval(head,black,s*.0065*nose,-.0462,at(.0065,-.045)-.0028,.0032,.0014,.003)
 }
 // an open, toothy smile that grows out of the closed mouth
 {let grin=head.face.grin=bone(head,0,-.063,at(0,-.063)-.016);grin.userData.solid=true;let g=[],cc=[],ii=[],n=16,m=7,shades=[lip,0xf3efe9,0xf3efe9,0xf3efe9,0x35100f,0x8f3b3a,0x35100f,lip].map(c=>new T.Color(c)),W=kid?.03:.0265;
 for(let r=0;r<=m;r++)for(let j=0;j<=n;j++){let u=j/n*2-1,top=-.0585+.0095*u*u,deep=.0175*Math.pow(Math.max(0,1-u*u),.62),k=[-.09,.0,.2,.42,.46,.8,.98,1.12][r],x=u*W*(r===0||r===m?1.05:1),y=top-deep*k-(r===m?.001:0)+(r===0?.0016:0);g.push(x,y+.063,at(Math.abs(x),y)+(r===0||r===m?.0018:.0034)-(at(0,-.063)-.016));let q=Math.abs(u)>.74&&r>0&&r<4?shades[4]:shades[r];cc.push(q.r,q.g,q.b);if(r&&j){let v=r*(n+1)+j;ii.push(v-n-2,v-1,v-n-1,v-n-1,v-1,v)}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g,3));geo.setAttribute('color',new T.Float32BufferAttribute(cc,3));geo.setIndex(ii);geo.computeVertexNormals();mesh(grin,geo,new T.MeshLambertMaterial({vertexColors:true}))}
 if(kid&&profile.glasses){let frame=new T.MeshLambertMaterial({color:glassTones[profile.glasses]});frame.userData.gloss=.9;let z=at(.031,-.004)+.019;
 for(let s of [-1,1]){let ring=mesh(head,new T.TorusGeometry(.024,.0022,7,24),frame,s*.0325,-.004,z);ring.rotation.y=s*.24;ring.scale.set(1.08,.92,1);box(head,frame,s*.0665*wide,.0,z-.05,.0035,.005,.094).rotation.y=s*-.2}
 box(head,frame,0,.001,z+.0045,.02,.0032,.0032)}
 let front=at(0,-.0645);
 for(let s of [-1,1]){let l=bone(head,0,-.066,front-.0018);l.userData={s,solid:true};oval(l,lipSkin,s*.0072,.0004,-.0026,.0108,.0022,.0034);head.face.lips.push(l)}
 let mouth=head.face.mouth=bone(head,0,-.0685,front-.0005);mouth.userData.solid=true;oval(mouth,0x2c0b0b,0,0,0,.0155,.0098,.0048);oval(mouth,0xe8e2da,0,.0052,.0012,.0115,.0026,.0042)
}
function athlete(i,ref=false){
 let blue=i<5,keeper=!ref&&i%5===0,kit=kitNow(),shirt=ref?REF_SHIRT:keeper?(blue?kit.keeper||0xfbaf17:0x12b783):blue?kit.shirt:0xe2162e,trim=ref?0x15181f:blue?kit.trim:0xffd299,pants=ref?0x15181f:keeper?navy:blue?kit.pants:0x141c36;
 let skin=i===4?skinTones[profile.skin]:[0x874128,0xce8457,0x6f3825,0xf1b584,0xb76d43][(i*3)%5],hair=i===4?hairTones[profile.hue]:i===3?0x704029:0x231916;
 skin=new T.MeshLambertMaterial({color:skin});skin.color.multiplyScalar(1.06+.42*(1-Math.min(1,skin.color.r*1.25)));skin.userData.gloss=.62;hair=new T.MeshLambertMaterial({color:hair});hair.userData.gloss=.35;
 let boot=new T.MeshLambertMaterial({color:i===4?shoeColors[profile.boots]:ref?0x16181c:i%2?0x142136:0xff5b11});boot.userData.gloss=.95;
 let root=group(),rig=group(root),body=bone(rig,0,.91,0),head=bone(body,0,.711,.042),legs=[],arms=[];
 shadow(root,0,0,1.02,.62);
 loft(body,fabric(shirt,i),(rows=>ref?rows.map(([y,w,...rest])=>[y,w*(1-.07*smooth((y-.05)/.12)-.05*smooth((y-.3)/.14)),...rest]):rows)([[.015,.15,.105],[.045,.178,.12],[.082,.165,.112],[.102,.172,.12],[.185,.154,.109],[.26,.174,.12],[.37,.196,.13,.013],[.44,.206,.133,.013],[.485,.203,.118,.006],[.519,.176,.1],[.548,.128,.083],[.57,.082,.07,.004],[.578,.06,.06,.006]]),.006,36);
 
 loft(body,skin,[[.545,.088,.07],[.575,.066,.064,.006],[.61,.058,.062,.017],[.66,.06,.066,.028],[.7,.05,.06,.036]]);
 loft(body,trim,[[.561,.104,.079,.003],[.576,.084,.075,.006],[.589,.07,.071,.01],[.584,.063,.064,.01]]);
 sculptHead(head,skin,hair,i,ref);
 let tail=null;
 if(ref){
 tail=bone(head,0,.052,-.112);tail.userData.solid=true;
 loft(tail,hair,[[-.27,.004,.004,-.035],[-.25,.013,.012,-.036],[-.19,.025,.022,-.04],[-.11,.032,.027,-.038],[-.04,.029,.026,-.026],[.0,.021,.022,-.012],[.018,.017,.02,.006],[.026,.004,.005,.012]],.05,14);
 mesh(tail,new T.TorusGeometry(.02,.0065,8,16),0xbaff37,0,.001,-.004).rotation.x=.75;
 for(let s of [-1,1])loft(head,hair,[[-.088,.002,.003,.046,s*.069],[-.07,.0045,.007,.05,s*.0735],[-.03,.0055,.0095,.047,s*.0775],[.01,.006,.011,.045,s*.0765],[.05,.006,.014,.04,s*.07],[.075,.003,.008,.03,s*.058]],.05,10)
 }
 loft(body,pants,[[-.075,.13,.085],[-.055,.18,.126],[.008,.18,.127],[.044,.163,.115]],.008,28);
 for(let s of [-1,1]){
 let thigh=bone(rig,.091*s,.916,0);thigh.rotation.order='ZYX';let shin=bone(thigh,0,-.437,0),foot=bone(shin,0,-.405,0);
 loft(thigh,skin,[[-.475,.036,.04,.006],[-.452,.054,.058,.01],[-.425,.06,.064,.012],[-.39,.062,.066,.008],[-.34,.069,.076,.003],[-.27,.081,.093],[-.13,.095,.109],[0,.082,.086]]);
 loft(thigh,pants,[[-.27,.088,.104],[-.292,.105,.121],[-.24,.103,.119],[-.178,.101,.119],[-.06,.1,.13],[.012,.083,.121],[.04,.031,.043]],.016,24);
 loft(thigh,shirt,[[-.2935,.1085,.1245],[-.276,.1085,.1245]],.012,24);
 loft(shin,shirt,[[-.431,.038,.043],[-.37,.038,.044],[-.3,.042,.05,-.007],[-.235,.05,.062,-.017],[-.17,.058,.07,-.022],[-.11,.059,.066,-.015],[-.062,.057,.06,-.003]]);
 loft(shin,skin,[[-.075,.054,.056],[-.035,.057,.062,.004],[0,.0585,.063,.01],[.018,.05,.055,.009],[.03,.03,.034,.004]]);
 loft(shin,ref?0x15181f:white,[[-.092,.0605,.0665,-.0105],[-.074,.06,.064,-.007]]);
 loft(foot,boot,[[-.052,.044,.112,.044],[-.04,.052,.13,.05],[-.02,.053,.13,.05],[.002,.047,.112,.036],[.02,.042,.078,.006],[.045,.042,.052,-.012],[.052,.034,.042,-.012]]);
 oval(foot,navy,0,-.048,.056,.063,.019,.137);
 for(let j of [-1,1])for(let k=0;k<3;k++){box(foot,0xcdcfcf,j*.032,-.064,-.011+.064*k,.014,.017,.015);box(foot,white,j*.0495,-.014,.03+k*.023,.006,.048,.009).rotation.x=.4}
 for(let k=0;k<4;k++)box(foot,white,0,.029-.0065*k,.052+.017*k,.046-.003*k,.005,.006);
 let upper=bone(body,s*(ref?.176:.196),.48,0),lower=bone(upper,0,-.296,0);
 upper.rotation.z=s*.13;
 oval(upper,shirt,-s*.018,-.012,0,.06,.05,.072);
 loft(upper,skin,[[-.325,.03,.032],[-.305,.041,.043],[-.262,.045,.049],[-.2,.053,.061,.004],[-.14,.057,.063],[-.09,.05,.058]]);
 loft(upper,shirt,[[-.185,.063,.072],[-.2,.077,.088],[-.13,.074,.085],[-.06,.069,.082,0,-s*.004],[-.01,.062,.077,0,-s*.014],[.018,.05,.064,0,-s*.026],[.036,.03,.044,0,-s*.042],[.042,.01,.02,0,-s*.055]],.014,24);
 loft(upper,trim,[[-.2015,.0805,.0915],[-.183,.0795,.0905]],.01,24);
 loft(lower,skin,[[-.265,.027,.031],[-.22,.028,.034],[-.16,.034,.041],[-.09,.043,.049],[-.045,.046,.05],[0,.042,.044],[.025,.034,.036],[.036,.018,.02]]);
 oval(lower,keeper?white:skin,0,-.288,.005,.033,.046,.043);for(let j=0;j<4;j++)oval(lower,keeper?white:skin,0,-.329+.006*Math.abs(j-1),-.025+j*.019,.019,.035,.012);oval(lower,skin,-s*.02,-.296,.046,.017,.036,.015);
 if(i===4&&s===-1){
 let band=loft(upper,new T.MeshLambertMaterial({map:texture(8,8,c=>{c.fillStyle='#ffd600';c.fillRect(0,0,8,8)})}),[[-.15,.0775,.0885],[-.095,.0765,.0875]],.014,24);
 band.name='captain';
 }
 for(let j=0;j<3;j++)box(thigh,shirt,s*.095,-.172,-.022+j*.022,.009,.166,.011);
 for(let part of [thigh,shin,foot,upper,lower])batch(part);
 legs.push({thigh,shin,foot,s});arms.push({upper,lower,s})
 }
 batch(body);batch(head);
 bindPlayer(rig);
 let stature=[1.068,1.026,.986,1.011,1.02,1.072,1.047,1.014,.974,1.038][i]||1.02;rig.scale.set([1.05,1.075,.945,.968,1,1.08,1.086,.977,.944,1.028][i]||.99,stature,stature);if(ref)rig.scale.set(.87,.965,.93);if(i===4){let t=[.89,.955,1.02][profile.tall];rig.scale.set(t*.97,t,t)}
 rig.traverse(m=>{if(m.isMesh)m.castShadow=true});
 return {root,rig,body,head,legs,arms,tail,i,x:0,z:0,angle:blue?pi/2:-pi/2,speed:0,phase:0,kick:0}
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
 let dive=Math.sin(pi*(p.dive||0)/DIVE),slide=Math.sin(pi*(p.slide||0)/.52);
 if(dive>0){
 let v=1-p.dive/DIVE,reach=key(v,[0,0,.08,.16,.29,1,.6,1,.86,.3,1,0]),height=p.keeperH||.1;
 let roll=key(v,[0,0,.07,.08,.29,1.21,.48,1.49,.68,1.42,.87,.55,1,0])*(1-.21*height);
 p.rig.rotation.z=roll*p.side;
 p.rig.position.y=key(v,[0,0,.065,-.11,.28,.14+height*.39,.48,.18,.68,.16,.87,-.2,1,0]);
 for(let arm of p.arms){arm.upper.rotation.z=arm.s*(.49+2.39*reach);arm.lower.rotation.x=-.34;arm.upper.rotation.x=-.28;if(p.carry>.5){arm.upper.rotation.z=arm.s*.04;arm.upper.rotation.x=mix(-.55,-2.95,reach);arm.lower.rotation.x=mix(-1.65,-.2,reach);arm.lower.rotation.z=-arm.s*.25}}
 for(let l of p.legs){l.shin.rotation.x=.32+reach*(l.s===p.side?.67:.27)+key(v,[0,0,.62,0,.85,1,1,0]);l.thigh.rotation.x=-.26*reach}
 }
 if(slide>0){p.rig.position.y-=.62*slide;p.body.rotation.x=-.71*slide;for(let l of p.legs){l.thigh.rotation.x=-1.38*slide;l.shin.rotation.x=l.s===1?.11:1.02}}
 if(p.trick>0)p.rig.rotation.y+=2*pi*smooth(p.trick/.48);
 if(p.carry&&!dive){for(let a of p.arms){a.upper.rotation.z=a.s*.03;a.upper.rotation.x=-.44;a.lower.rotation.x=-1.65;a.lower.rotation.z=-a.s*.3}}
 motionLayer(p,t);express(p,t,dt);
 if(p.cheer)rejoice(p,t)
}
let football=group();
{
 let g=(1+Math.sqrt(5))/2,five=[],six=[];
 for(let a of [-1,1])for(let b of [-1,1])five.push(V(0,a,b*g),V(a,b*g,0),V(b*g,0,a));
 for(let a of [-1,1])for(let b of [-1,1]){for(let c of [-1,1])six.push(V(a,b,c));six.push(V(0,a*g,b/g),V(a*g,b/g,0),V(a/g,0,b*g))}
 for(let v of [...five,...six])v.normalize();
 let skin=(relief)=>texture(512,256,(c,w,h)=>{let img=c.createImageData(w,h),d=V();
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let th=pi*(j+.5)/h,ph=2*pi*(i+.5)/w;d.set(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));
 let best=-1,next=-1,kind=0;for(let k=0;k<32;k++){let v=k<12?five[k]:six[k-12],q=d.dot(v)+(k<12?-.0085:0);if(q>best){next=best;best=q;kind=k}else if(q>next)next=q}
 let seam=clamp((best-next)/.016,0,1),k=4*(j*w+i),dark=kind<12,rgb=relief?[seam*255,seam*255,seam*255]:dark?[22,27,46]:best>.985&&kind%3===0?[190,232,70]:[243,245,248];
 for(let n=0;n<3;n++)img.data[k+n]=relief?rgb[n]:rgb[n]*(.45+.55*seam);img.data[k+3]=255}c.putImageData(img,0,0)});
 let bump=skin(true);bump.colorSpace=T.NoColorSpace;
 let m=mesh(football,new T.SphereGeometry(.137,36,24),new T.MeshStandardMaterial({map:skin(false),bumpMap:bump,bumpScale:1.5,roughness:.38,envMapIntensity:.8}));m.castShadow=true
}
let ballShadow=shadow(scene,0,0,.55,.37);
