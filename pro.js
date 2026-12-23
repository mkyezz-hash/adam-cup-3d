'use strict';
const teams=['Rockets','Comets','Falcons','Tigers','Sharks','Lions','Storm'];
const $all=s=>document.querySelectorAll(s);
function lights(){
 quality=profile.graphics;resize();let night=profile.night,rain=profile.weather;
 hemi.intensity=night?.95:rain?1.5:1.2;hemi.color.setHex(night?0xc3d5ff:0xe3eeff);hemi.groundColor.setHex(night?0x47604a:0x7b9264);
 sun.intensity=night?2.1:rain?.75:2.75;sun.color.setHex(night?0xe6f0ff:0xffedd2);rim.intensity=night?2.2:1.1;
 scene.background.setHex(night?0x0a1024:rain?0x8b98a6:0x8fc3f0);scene.fog.color.setHex(night?0x1a2645:rain?0x98a4b0:0xbbd6f3);
 scene.fog.density=(night?.009:.006)+(rain?.007:0);renderer.toneMappingExposure=night?1.2:1.08;wet.value=rain;
 renderer.shadowMap.enabled=quality>0;renderer.shadowMap.type=T.PCFSoftShadowMap;
 sun.position.set(-13,25,12);sun.castShadow=true;sun.shadow.mapSize.set(quality===2?2048:1024,quality===2?2048:1024);
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 Object.assign(sun.shadow.camera,{left:-27,right:27,top:23,bottom:-23,near:.2,far:71});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00045;sun.shadow.normalBias=.021;
 turf.material.color.setHex(night?0xe2ecf0:0xffffff);scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});
 for(let l of lamps)l.visible=!!night;
}
lights();
function stadium(t){
 for(let [p,y,j] of spectators)p.position.y=y+(.018+(state==='goal'?.12:0))*Math.sin(t*6+j);
 for(let [p,pole,j] of banners){pole.rotation.z=.25*Math.sin(t*2+j);let a=p.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,(a.getX(i)+1)*.13*Math.sin(t*5+a.getX(i)*5+j));a.needsUpdate=true}
 if(netTime>0||netDirty){
 for(let [line,arr] of nets){let a=line.geometry.attributes.position;
 for(let i=0;i<a.count;i++){let x=arr[i*3],z=arr[i*3+2],wave=Math.sin(17*netTime)*netTime*.44;
 a.setX(i,x+Math.sign(x)*Math.max(0,Math.abs(x)-22)*wave*Math.exp(-((z-ball.z)**2)/3)*(x*ball.x>0?1:0))}
 a.needsUpdate=true}netDirty=netTime>0
 }
}
let trophy=group();trophy.visible=false;
let gold=new T.MeshStandardMaterial({color:0xfabd30,metalness:.46,roughness:.24});
loft(trophy,gold,[[0,.25,.25],[.08,.25,.25],[.14,.11,.11],[.35,.056,.056],[.4,.13,.13],[.5,.25,.25],[.7,.32,.32],[.98,.36,.36],[1,.39,.39],[1.02,.37,.37],[.94,.32,.32],[.45,.03,.03]]);
for(let s of [-1,1])mesh(trophy,new T.TorusGeometry(.18,.026,8,32),gold,s*.32,.77,0);
box(trophy,navy,0,-.04,0,.53,.12,.53);
function refit(){
 for(let i=1;i<5;i++){let old=players[i];scene.remove(old.root);old.root.traverse(m=>{if(!m.isMesh)return;if(m.isSkinnedMesh){m.skeleton.dispose();m.material.dispose()}if(m.geometry!==sphere&&m.geometry!==cube)m.geometry.dispose();if(m.material.map&&m.material!==shadowMat){m.material.map.dispose();m.material.dispose()}});players[i]=athlete(i)}
 reset()
}
function popup(title,content,cta='',go=null,back='Main menu',ret=menu){
 release();$('heading').textContent=title;$('details').innerHTML=content;$('resume').hidden=!cta;$('resume').textContent=cta;$('resume').onclick=go;
 $('back').textContent=back;$('back').onclick=ret;$('modal').hidden=false
}
function menu(){entry=0;$('formation').hidden=true;$('angle').hidden=true;gates.visible=false;shootout=false;$('modal').classList.remove('cupView');
 state='menu';reset();release();trophy.visible=false;$('modal').hidden=$('hud').hidden=true;$('menu').hidden=false;hidePlay();if(window.speechSynthesis)speechSynthesis.cancel()
}
function hidePlay(){
 $('hud').classList.remove('clean');$('pen').hidden=$('skip').hidden=$('goal').hidden=true;$('caption').textContent=$('notice').textContent='';$('score').style.visibility='';$('pause').hidden=false;
}
function setting(label,key,choices){return '<div class="choice"><b>'+label+'</b><div class="row">'+choices.map((v,i)=>'<button data-key="'+key+'" data-index="'+i+'" class="'+(profile[key]===i?'on':'')+'">'+v+'</button>').join('')+'</div></div>'}
function choose(container){for(let b of $all('[data-key]'))b.onclick=()=>{let k=b.dataset.key;profile[k]=+b.dataset.index;save();if(['hair','kit','boots','gold'].includes(k))refit();if(['graphics','night','ground','weather'].includes(k)){lights();venue()}container()}}
function settings(){popup('MATCH SETUP',setting('Difficulty','difficulty',['Easy','Normal','Hard'])+setting('Graphics','graphics',['Smooth','Balanced','High'])+setting('Rules','rules',['Arcade','Simulation'])+setting('Adaptive AI','adapt',['Off','On'])+setting('Venue','ground',['Adam Arena','Royal Park','Desert Crown'])+setting('Lighting','night',['Day','Night'])+setting('Weather','weather',['Dry','Rain'])+setting('Commentary','voice',['Off','On'])+setting('Show AI thinking','aidebug',['Off','On'])+'<small>Commentary uses the English voice on this device when available. Choose Smooth if play feels slow.</small>');choose(settings)}
function club(){
 popup('ADAM  /  10','<div class="stats">'+['Goals','Assists','Wins','Cups'].map((n,i)=>'<div class="summary"><b>'+[profile.goals,profile.assists,profile.wins,profile.cups][i]+'</b>'+n+'</div>').join('')+'</div>'+setting('Kit','kit',['Blue','Teal','Violet'])+setting('Hair','hair',['Short','Crop','Curls'])+setting('Boots','boots',['Fire','Lime','Black'])+setting('Celebrate','celebration',['Jump','Spin'])+'<small>Saved on this device · Level '+(profile.level+1)+' · '+profile.xp+' XP · '+profile.drills+' training medals</small>');choose(club)
}
function modes(){
 let choices=[['cup','Champions Cup',profile.cup?'Resume round '+(profile.cup.round+1):'8 teams · knockout tournament'],['penalty','Penalty shootout','Take kicks and defend your goal'],['training','Training academy','Dribble, pass and shoot'],['career','Career','Level '+(profile.level+1)+' · '+profile.xp+' XP']];
 popup('PLAY',choices.map(([id,name,sub])=>'<button class="mode" id="'+id+'"><span>'+name+'<small>'+sub+'</small></span><b>PLAY</b></button>').join(''));
 $('cup').onclick=cupScreen;$('penalty').onclick=()=>start('penalty');$('training').onclick=training;$('career').onclick=career
}
function cupScreen(){
 if(!profile.cup){profile.cup={round:0,teams:['Adam FC',...teams]};save()}
 let {round,teams:bracket}=profile.cup;popup(['QUARTER-FINAL','SEMI-FINAL','FINAL'][round],bracket.map((n,i)=>i%2?'':'<div class="summary">'+n+' &nbsp; v &nbsp; '+bracket[i+1]+'</div>').join('')+'<small>Draws go to penalties. Your place is saved after each win.</small>','KICK OFF',()=>start('cup'))
}
function career(){
 let available=Math.max(0,profile.level*2-profile.skills.reduce((a,b)=>a+b,0));
 let names=['Noah','Omar','Lucas','Kai','Zayd','Leo'];
 let clubsList=clubs.slice(0,profile.level+1);
 popup('CAREER','<div class="summary">'+clubs[profile.club]+' · Level '+(profile.level+1)+' / 6 · '+profile.xp+' XP<br><b>'+(profile.level===5?'International championship':(100-profile.xp%100)+' XP to next level')+'</b> · '+profile.awards+' match awards</div>'+
 '<small>Earn 25 XP per game, 10 per goal and 25 for a win. Earn captaincy at level 3. Each level unlocks a club and two training points.</small>'+
 setting('Sign for','club',clubsList)+
 '<div class="row">'+['Shooting','Speed','Passing','Dribbling'].map((n,j)=>'<button data-stat="'+j+'" '+(!available||profile.skills[j]>=4?'disabled':'')+'>'+n+' '+profile.skills[j]+' / 4</button>').join('')+'</div><small>'+available+' training points · Tap an attribute to improve it.</small>'+
 '<div class="row"><button id="pick">Dream team</button></div>'+(profile.level>=2?setting('Gold kit','gold',['Off','On']):''),'PLAY MATCH',()=>start('career'));
 choose(career);for(let b of $all('[data-stat]'))b.onclick=()=>{profile.skills[+b.dataset.stat]++;save();career()};
 $('pick').onclick=()=>{function squad(){
 popup('DREAM TEAM','<small>Choose three teammates alongside Sam in goal and Adam up front. Select a starter to free a place.</small><div class="row">'+names.map((n,j)=>'<button data-player="'+j+'" class="'+(profile.squad.includes(j)?'on':'')+'">'+n+' · '+['Anchor','Winger','Playmaker','Sprinter','Stopper','Finisher'][j]+'</button>').join('')+'</div>',profile.squad.length===3?'SAVE TEAM':'',()=>{save();career()},'Cancel',()=>{profile.squad=previous;career()});
 for(let b of $all('[data-player]'))b.onclick=()=>{let n=+b.dataset.player;if(profile.squad.includes(n))profile.squad=profile.squad.filter(j=>j!==n);else if(profile.squad.length<3)profile.squad.push(n);squad()}
 }let previous=profile.squad.slice();squad()}
}
function training(){
 popup('ACADEMY','<div class="summary">30 seconds per challenge · Earn a medal</div>'+[['dribble','Run through three gates'],['passing','Complete four passes'],['shooting','Score three goals']].map(([id,name])=>'<button class="mode" id="'+id+'">'+name+'</button>').join(''));
 for(let id of ['dribble','passing','shooting'])$(id).onclick=()=>start(id)
}
function controls(){popup('CONTROLS','<b>Move</b> with the left stick. Hold Sprint for speed. Tap Skill to spin or hold it to shield.<br><br><b>Pass</b> toward a teammate. Hold for a through ball, or swipe up for a lob. Hold Shoot to charge, then release. Adam’s full charge triggers Power Shot.<br><br><b>Defend</b> with Press to chase. Switch changes player. Tap Tackle nearby or slide from farther out. In Simulation, late slides risk cards.<br><br>Hold Sprint and charge Shoot to chip. Tap Shoot while a high pass arrives to head or volley it.','PLAY NOW',()=>start('quick'))}
function say(line){
 if(mute||!profile.voice||!window.speechSynthesis)return;
 try{let voices=speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.startsWith('en'));if(!voices.length)return;let msg=new SpeechSynthesisUtterance(line);msg.voice=voices[0];msg.rate=1.1;msg.volume=.78;speechSynthesis.cancel();speechSynthesis.speak(msg)}catch{}
}
if(window.speechSynthesis)speechSynthesis.getVoices();

let crowdLoop,crowdGain;
function terrace(){
 if(!ac||crowdLoop)return;
 let rate=ac.sampleRate,buffer=ac.createBuffer(1,rate*8,rate),data=buffer.getChannelData(0),sm=0,rumble=0;
 for(let i=0;i<data.length;i++){
 let t=i/rate,beat=t%.5;sm+=.22*(2*Math.random()-1-sm);rumble+=.015*(sm-rumble);
 let chant=0,env=Math.min(1,beat*23)*Math.max(0,1-2.25*beat);
 if(t>=2&&t<6)for(let v=0;v<8;v++){let freq=[150,150,190,168,150,168,190,190][Math.floor((t-2)*2)]+(v-4)*1.7,theta=2*pi*freq*beat;chant+=env*(Math.sin(theta)+.34*Math.sin(theta*2)+.12*Math.sin(theta*4))*.018}
 data[i]=((sm+rumble)*.45+chant+Math.sin(345*beat)*Math.exp(-25*beat)*.08)*Math.min(1,t*6,(8-t)*6)
 }
 crowdLoop=ac.createBufferSource();crowdLoop.buffer=buffer;crowdLoop.loop=true;crowdGain=ac.createGain();crowdGain.gain.value=0;crowdLoop.connect(crowdGain);crowdGain.connect(ac.destination);crowdLoop.start()
}
function strip(name){
 let j=teams.indexOf(name),c=[0xe2162e,0xe9650d,0x992659,0xd87c17,0xbd1538,0xa11623,0xc53a16][j]||0xe2162e;
 for(let p of players.slice(6)){
 let panel=p.body.children.find(m=>m.material?.map&&!m.material.transparent);
 if(!panel)continue;
 panel.material.map.dispose();panel.material.dispose();panel.material=fabric(c,p.i,name.toUpperCase());
 p.rig.traverse(m=>{
 if(!m.isMesh||!m.geometry.attributes.color)return;
 let a=m.geometry.attributes.color,orig=a.array;
 if(!m.userData.sleeve){m.userData.sleeve=[];let base=new T.Color(0xe2162e);for(let k=0;k<orig.length;k+=3)if(Math.abs(orig[k]-base.r)<.001&&Math.abs(orig[k+1]-base.g)<.001)m.userData.sleeve.push(k/3)}
 let color=new T.Color(c);for(let k of m.userData.sleeve)a.setXYZ(k,color.r,color.g,color.b);a.needsUpdate=true
 })
 }
}

