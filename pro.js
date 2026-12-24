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
 Object.assign(sun.shadow.camera,{left:-33,right:33,top:26,bottom:-26,near:.2,far:78});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00045;sun.shadow.normalBias=.021;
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
 a.setX(i,x+Math.sign(x)*Math.max(0,Math.abs(x)-HL)*wave*Math.exp(-((z-ball.z)**2)/3)*(x*ball.x>0?1:0))}
 a.needsUpdate=true}netDirty=netTime>0
 }
}
let trophy=group();trophy.visible=false;
let gold=new T.MeshStandardMaterial({color:0xfabd30,metalness:.46,roughness:.24});
loft(trophy,gold,[[0,.25,.25],[.08,.25,.25],[.14,.11,.11],[.35,.056,.056],[.4,.13,.13],[.5,.25,.25],[.7,.32,.32],[.98,.36,.36],[1,.39,.39],[1.02,.37,.37],[.94,.32,.32],[.45,.03,.03]]);
for(let s of [-1,1])mesh(trophy,new T.TorusGeometry(.18,.026,8,32),gold,s*.32,.77,0);
box(trophy,navy,0,-.04,0,.53,.12,.53);
function refit(){
 for(let i=0;i<5;i++){let old=players[i];scene.remove(old.root);old.root.traverse(m=>{if(!m.isMesh)return;if(m.isSkinnedMesh){m.skeleton.dispose();m.material.dispose()}if(m.geometry!==sphere&&m.geometry!==cube)m.geometry.dispose();if(m.material.map&&m.material!==shadowMat){m.material.map.dispose();m.material.dispose()}});players[i]=athlete(i)}
 reset();worn=look()
}
function popup(title,content,cta='',go=null,back='Main menu',ret=menu){
 release();$('heading').textContent=title;$('details').innerHTML=content;$('resume').hidden=!cta;$('resume').textContent=cta;$('resume').onclick=go;
 $('back').textContent=back;$('back').onclick=ret;$('modal').hidden=false;$('modal').classList.remove('proView')
}
function menu(){entry=0;$('formation').hidden=true;$('angle').hidden=true;gates.visible=false;shootout=false;$('modal').classList.remove('cupView');
 state='menu';tour='';mode='quick';wear('');signs();reset();release();trophy.visible=false;$('modal').hidden=$('hud').hidden=true;$('menu').hidden=false;hidePlay()
}
function hidePlay(){
 $('hud').classList.remove('clean');$('pen').hidden=$('skip').hidden=$('goal').hidden=true;$('caption').textContent=$('notice').textContent='';$('score').style.visibility='';$('pause').hidden=false;
}
function setting(label,key,choices){return '<div class="choice"><b>'+label+'</b><div class="row">'+choices.map((v,i)=>'<button data-key="'+key+'" data-index="'+i+'" class="'+(profile[key]===i?'on':'')+'">'+v+'</button>').join('')+'</div></div>'}
function swatches(label,key,colors){return '<div class="choice"><b>'+label+'</b><div class="row">'+colors.map((c,i)=>'<button data-key="'+key+'" data-index="'+i+'" aria-label="'+label+' '+(i+1)+'" class="swatch'+(profile[key]===i?' on':'')+'" style="background:#'+c.toString(16).padStart(6,'0')+'"></button>').join('')+'</div></div>'}
function choose(container){for(let b of $all('[data-key]'))b.onclick=()=>{let k=b.dataset.key,box=$('modal').querySelector('section'),y=box.scrollTop;profile[k]=+b.dataset.index;save();if(['hair','kit','boots','gold','skin','hue','eyes','glasses','tall'].includes(k)){refit();signs()}if(k==='celebration')showJoy();if(['graphics','night','ground','weather'].includes(k)){lights();venue()}container();box.scrollTop=y}}
function settings(){popup('MATCH SETUP',setting('Difficulty','difficulty',['Easy','Normal','Hard'])+setting('Graphics','graphics',['Smooth','Balanced','High'])+setting('Rules','rules',['Arcade','Simulation'])+setting('Adaptive AI','adapt',['Off','On'])+setting('Venue','ground',['Adam Arena','Royal Park','Desert Crown'])+setting('Lighting','night',['Day','Night'])+setting('Weather','weather',['Dry','Rain'])+setting('Sprint energy','tire',['Off','On'])+setting('Intro video','intro',['Off','On'])+setting('Show AI thinking','aidebug',['Off','On'])+'<button id="watch">Watch intro</button><small>Choose Smooth if play feels slow.</small>');choose(settings);$('watch').onclick=openIntro}
function club(){
 popup(mateName(4).toUpperCase()+'  /  '+mateNum(4),'<div class="stats">'+['Goals','Assists','Wins','Cups'].map((n,i)=>'<div class="summary"><b>'+[profile.goals,profile.assists,profile.wins,profile.cups][i]+'</b>'+n+'</div>').join('')+'</div>'+swatches('Skin','skin',skinTones)+setting('Hair','hair',['Short','Crop','Curls','Big curls'])+swatches('Hair colour','hue',hairTones)+swatches('Eyes','eyes',eyeTones)+setting('Glasses','glasses',['None','Black','Blue','Red'])+setting('Height','tall',['Small','Medium','Tall'])+swatches('Kit','kit',kitColors)+swatches('Boots','boots',shoeColors)+setting('Celebrate','celebration',['Jump','Spin','Knee slide','Dance','Aeroplane','Surprise'])+'<small>Saved on this device · Level '+(profile.level+1)+' · '+profile.xp+' XP · '+profile.drills+' training medals</small>');$('modal').classList.add('proView');choose(club)
}
function modes(){
 let line=k=>{let c=profile.tours[k],n=profile.titles[k];return(c?c.me+' · '+['Quarter-final','Semi-final','Final'][c.round]:TOURS[k].sides.join(' or '))+(n?' · Won '+n+(n>1?' times':' time'):'')};
 let choices=[['cl','Champions League',line('cl')],['wc','World Cup',line('wc')],['cup','Adam Cup',profile.cup?'Resume round '+(profile.cup.round+1):profile.team.name+' · 8-team knockout'],['penalty','Penalty shootout','Take kicks and defend your goal'],['training','Training academy','Dribble, pass and shoot'],['career','Career','Level '+(profile.level+1)+' · '+profile.xp+' XP']];
 popup('PLAY',choices.map(([id,name,sub])=>'<button class="mode" id="'+id+'"><span>'+name+'<small>'+sub+'</small></span><b>PLAY</b></button>').join(''));
 for(let k of ['cl','wc'])$(k).onclick=()=>cupScreen(k);$('cup').onclick=()=>cupScreen('');$('penalty').onclick=()=>start('penalty');$('training').onclick=training;$('career').onclick=career
}
function career(){
 let available=Math.max(0,profile.level*2-profile.skills.reduce((a,b)=>a+b,0));
 let clubsList=clubs.slice(0,profile.level+1);
 popup('CAREER','<div class="summary">'+clubs[profile.club]+' · Level '+(profile.level+1)+' / 6 · '+profile.xp+' XP<br><b>'+(profile.level===5?'International championship':(100-profile.xp%100)+' XP to next level')+'</b> · '+profile.awards+' match awards</div>'+
 '<small>Earn 25 XP per game, 10 per goal and 25 for a win. Earn captaincy at level 3. Each level unlocks a club and two training points.</small>'+
 setting('Sign for','club',clubsList)+
 '<div class="row">'+['Shooting','Speed','Passing','Dribbling'].map((n,j)=>'<button data-stat="'+j+'" '+(!available||profile.skills[j]>=4?'disabled':'')+'>'+n+' '+profile.skills[j]+' / 4</button>').join('')+'</div><small>'+available+' training points · Tap an attribute to improve it.</small>'+
 '<div class="row"><button id="pick">'+profile.team.name+': names and numbers</button></div>'+(profile.level>=2?setting('Gold kit','gold',['Off','On']):''),'PLAY MATCH',()=>start('career'));
 choose(career);for(let b of $all('[data-stat]'))b.onclick=()=>{profile.skills[+b.dataset.stat]++;save();career()};
 $('pick').onclick=()=>teamScreen(career)
}
function training(){
 popup('ACADEMY','<div class="summary">30 seconds per challenge · Earn a medal</div>'+[['dribble','Run through three gates'],['passing','Complete four passes'],['shooting','Score three goals']].map(([id,name])=>'<button class="mode" id="'+id+'">'+name+'</button>').join(''));
 for(let id of ['dribble','passing','shooting'])$(id).onclick=()=>start(id)
}
function controls(){popup('CONTROLS','<div id="howto"><b>Move</b> with the left stick. Hold Sprint for speed: the ring round the button is your energy, and it fills up again when you jog. Tap Skill to spin or hold it to put your body between a rival and the ball.<br><br><b>Pass</b> toward a teammate. Hold for a through ball, or swipe up for a lob. The ring on the grass shows who will get it. Tap Pass again while the ball is moving for a one-two.<br><br><b>Shoot</b>: hold to charge, then release. Slide your thumb up before letting go to chip the keeper, down for a low, hard shot, or sideways to curl it.<br><br><b>⚡ Lightning shot</b>: passes, tackles and tricks fill the ring round Shoot. When it glows, hold Shoot with '+mateName(4)+'.<br><br><b>Defend</b> with Press to chase. Switch changes player. Tap Tackle when you are close and in front or beside the ball: from behind it often misses and can be a foul. Slide from farther out, but late slides risk cards.<br><br><b>Corners and free kicks</b>: aim the dotted line with the stick. Tap Cross at a corner, then tap Shoot as the ball arrives. At a free kick hold Shoot for power, or tap Pass to play it short.<br><br><b>Just '+mateName(4)+'</b> (chosen on the main menu): you are always '+mateName(4)+'. Run into space and tap Call to get the ball, or tap Shoot to tell a teammate to shoot.<br><br><b>Your keeper</b> holds the ball for a few seconds. Aim with the stick, tap Throw to roll it out, hold Throw to throw it long, or tap Kick.<br><br>Tap Shoot while a high pass arrives to head or volley it.</div>','PLAY NOW',()=>start('quick'))}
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
