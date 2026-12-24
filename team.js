'use strict';
// Pitch size, Adam's own team, and the clubs and countries he can lead. Loaded first; the functions run later.
const HL=28,HW=15.5,EX=HL-22,EZ=HW-12; // half length, half width, and how far each moved out since 4.2
const ROLES=['Anchor','Winger','Playmaker','Sprinter','Stopper','Finisher'],GK=6,CAPTAIN=7;
const freshTeam=()=>({name:'Dream Team',names:['Noah','Omar','Lucas','Kai','Zayd','Leo','Sam','Adam'],nums:[7,8,9,11,12,14,1,10]});
const tidy=(text,max)=>String(text??'').replace(/[<>&"`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,max);
function checkTeam(t){ // repair anything missing or damaged in a save
 let d=freshTeam(),seen=new Set(),nums=d.names.map((_,j)=>{let n=Math.round(+t?.nums?.[j]);return n>0&&n<100&&!seen.has(n)&&seen.add(n)?n:0});
 nums=nums.map((n,j)=>{if(n)return n;n=d.nums[j];while(seen.has(n))n=n%99+1;seen.add(n);return n});
 return{name:tidy(t?.name,16)||d.name,names:d.names.map((n,j)=>tidy(t?.names?.[j],12)||n),nums}
}
const TOURS={
 cl:{title:'Champions League',sides:['Real Madrid','Al Nassr'],rivals:['Barcelona','Liverpool','Bayern Munich','Manchester City','Paris','Inter Milan','Al Hilal']},
 wc:{title:'World Cup',sides:['Egypt','Portugal'],rivals:['Brazil','Argentina','France','Spain','Morocco','Saudi Arabia','Germany']}
};
const SIDES={
 'Real Madrid':{code:'RMA',shirt:0xeef0f5,trim:0xd9a73a,pants:0xeef0f5},'Al Nassr':{code:'NSR',shirt:0xf4c000,trim:0x1c3f94,pants:0x1c3f94,keeper:0x7a3fb8},
 Egypt:{code:'EGY',shirt:0xc8102e,trim:0xffffff,pants:0xf4f5fa},Portugal:{code:'POR',shirt:0xa50f24,trim:0x12904a,pants:0x0b6b35,ink:'#ffe27a'}
};
// Rivals: code, first shirt, change shirt for when the colours are too close
const RIVALS={
 Barcelona:['BAR',0x8a1538,0xe9d64a],Liverpool:['LIV',0xc8102e,0x12706a],'Bayern Munich':['BAY',0xdc052d,0x23262f],'Manchester City':['MCI',0x6cabdd,0x1d2a4a],Paris:['PAR',0x14284f,0xb03040],'Inter Milan':['INT',0x0a55a5,0xe8762c],'Al Hilal':['HIL',0x1550b8,0xeef2fa],
 Brazil:['BRA',0xf5d000,0x1f49a8],Argentina:['ARG',0x7fb8e6,0x2b2f5c],France:['FRA',0x1f3a93,0xf2f2f2],Spain:['ESP',0xc60b1e,0xf0e2a0],Morocco:['MAR',0xb5202c,0xf2f2f2],'Saudi Arabia':['KSA',0x0b7a3e,0xf2f2f2],Germany:['GER',0xf2f3f5,0x23262f],
 Rockets:['RKT',0xe2162e],Comets:['COM',0xe9650d],Falcons:['FAL',0x992659],Tigers:['TIG',0xd87c17],Sharks:['SHA',0xbd1538],Lions:['LIO',0xa11623],Storm:['STO',0xc53a16]
};
const REF_SHIRT=0xf2dc12;
let tour='',me='',worn='',rivalShirt=0xe2162e;
const rgbOf=c=>[c>>16&255,c>>8&255,c&255],inkOn=c=>{let [r,g,b]=rgbOf(c);return r*.3+g*.59+b*.11>150?'#14224a':'#ffffff'};
const alike=(a,b)=>{let p=rgbOf(a),q=rgbOf(b);return hyp(p[0]-q[0],p[1]-q[1],p[2]-q[2])<120};
const radarColor=c=>'#'+new T.Color(c).lerp(new T.Color(0xffffff),.12).getHexString();
const us=()=>me||profile.team.name;
const kitNow=()=>SIDES[me]||{shirt:profile.gold&&profile.level>=2?0xb0760a:kitColors[profile.kit],trim:0x96f2ff,pants:0xf7f8ff};
const mateId=i=>i%5===0?GK:i%5===4?CAPTAIN:profile.squad[i%5-1]??i%5-1;
const mateName=i=>profile.team.names[mateId(i)],mateNum=i=>profile.team.nums[mateId(i)];
const shirtOf=i=>i<5?mateNum(i):i%5?6+i%5:1;
function codeOf(name){
 if(SIDES[name])return SIDES[name].code;if(RIVALS[name])return RIVALS[name][0];
 let w=name.toUpperCase().split(' ').filter(Boolean);return w.length>1?(w[0].slice(0,2)+w[w.length-1][0]):name.slice(0,3).toUpperCase()
}
const look=()=>JSON.stringify([me,profile.kit,profile.gold,profile.level>=2,profile.hair,profile.boots,profile.skin,profile.hue,profile.eyes,profile.glasses,profile.tall,profile.team,profile.squad]);
function wear(side=''){me=side;if(look()!==worn)refit()}
function signs(){ // the team name on the menu and round the pitch
 $('side').textContent=profile.team.name.toUpperCase();
 let c=banner.map.image.getContext('2d');c.fillStyle='#2965f8';c.fillRect(1450,0,600,128);c.fillStyle='white';c.font='italic 1000 78px Arial';c.fillText(us().toUpperCase(),1500,93,480);banner.map.needsUpdate=true;dressFans();if($('who').firstChild)whoButtons()
}
// Recolour a finished player: a new printed shirt, plus every surface painted in the old shirt colour
function dye(p,base,color,name){
 let panel=p.body.children.find(m=>m.material?.map&&!m.material.transparent);
 if(panel){panel.material.map.dispose();panel.material.dispose();panel.material=fabric(color,p.i,name)}
 p.rig.traverse(m=>{
 if(!m.isMesh||!m.geometry.attributes.color)return;let a=m.geometry.attributes.color,o=a.array;
 if(!m.userData.sleeve){m.userData.sleeve=[];let b=new T.Color(base);for(let k=0;k<o.length;k+=3)if(Math.abs(o[k]-b.r)<.001&&Math.abs(o[k+1]-b.g)<.001&&Math.abs(o[k+2]-b.b)<.001)m.userData.sleeve.push(k/3)}
 let c=new T.Color(color);for(let k of m.userData.sleeve)a.setXYZ(k,c.r,c.g,c.b);a.needsUpdate=true})
}
function strip(name){
 let mine=kitNow().shirt,[,first,second=0xf2f3f5]=RIVALS[name]||['',0xe2162e];rivalShirt=alike(first,mine)?second:first;
 for(let p of players.slice(5))dye(p,p.i===5?0x12b783:0xe2162e,p.i===5?0x12b783:rivalShirt,name.toUpperCase());
 dye(official,REF_SHIRT,[REF_SHIRT,0x35bfe0,0xf06aa8].find(c=>!alike(c,mine)&&!alike(c,rivalShirt))??REF_SHIRT,'');
 signs();let [a,b]=$('score').querySelectorAll('b');a.textContent=mode==='career'?['ACA','HBR','KNG','CAP','UTD','WLD'][profile.club]:codeOf(us());b.textContent=codeOf(name);
 a.style.borderColor=radarColor(mine);b.style.borderColor=radarColor(rivalShirt)
}
const cupNow=()=>tour?profile.tours[tour]:profile.cup;
function setCup(v){if(tour)profile.tours[tour]=v;else profile.cup=v}
function cupScreen(which=tour){
 tour=which;let cup=cupNow(),t=TOURS[tour];
 if(!cup&&t){
 popup(t.title.toUpperCase(),'<small>Choose your team. '+profile.team.name+' play in its kit, with your names and numbers.</small>'+t.sides.map((n,j)=>'<button class="mode" data-side="'+j+'"><span>'+n+'</span><b>CHOOSE</b></button>').join(''),'',null,'Back',()=>{tour='';modes()});
 for(let b of $all('[data-side]'))b.onclick=()=>{let rivals=t.rivals.slice();for(let k=rivals.length-1;k>0;k--){let j=~~(Math.random()*(k+1));[rivals[k],rivals[j]]=[rivals[j],rivals[k]]}let side=t.sides[+b.dataset.side];setCup({round:0,me:side,teams:[side,...rivals]});save();cupScreen()};
 return}
 if(!cup){cup=profile.cup={round:0,teams:['Adam FC',...teams]};save()}
 let {round,teams:bracket}=cup,name=(n,i)=>i?n:'<b>'+(cup.me||profile.team.name)+'</b>';
 popup(['QUARTER-FINAL','SEMI-FINAL','FINAL'][round],'<small>'+(t?t.title:'Adam Cup')+'</small>'+bracket.map((n,i)=>i%2?'':'<div class="summary">'+name(n,i)+' &nbsp; v &nbsp; '+bracket[i+1]+'</div>').join('')+'<small>Draws go to penalties. Your place is saved after each win.</small>'+(t?'<div class="row"><button id="swap">Change team and start again</button></div>':''),'KICK OFF',()=>start('cup'));
 if(t)$('swap').onclick=()=>{setCup(null);save();cupScreen()}
}
// Adam names the team and every player, picks the numbers and chooses who starts
function teamScreen(back=menu){
 let draft=JSON.parse(JSON.stringify(profile.team)),squad=profile.squad.slice();
 let read=()=>{draft.name=$('teamName').value;for(let f of $all('[data-name]'))draft.names[+f.dataset.name]=f.value};
 let draw=()=>{
 popup('MY TEAM','<label class="teamName">Team name <input id="teamName" maxlength="16" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></label><small>Type a name and a shirt number for every player, then choose three to start with '+(tidy(draft.names[CAPTAIN],12)||'Adam')+' and '+(tidy(draft.names[GK],12)||'Sam')+'. Styles such as Winger count in Career.</small><div class="squad">'+
 [CAPTAIN,GK,0,1,2,3,4,5].map(j=>{let fixed=j>5,on=fixed||squad.includes(j);return '<div class="mate"><input data-num="'+j+'" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Shirt number" enterkeyhint="done"><input data-name="'+j+'" maxlength="12" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Player name" enterkeyhint="done"><button '+(fixed?'disabled ':'data-player="'+j+'" ')+'class="'+(on?'on':'')+'">'+(j===CAPTAIN?'Captain':j===GK?'Keeper':ROLES[j])+(on&&!fixed?' ✓':'')+'</button></div>'}).join('')+'</div>'+(squad.length<3?'<small>Choose '+(3-squad.length)+' more to save.</small>':''),
 squad.length===3?'SAVE TEAM':'',()=>{read();profile.team=checkTeam({...draft,names:draft.names.map((n,j)=>tidy(n,12)||profile.team.names[j]),name:tidy(draft.name,16)||profile.team.name});profile.squad=squad;save();wear(me);signs();back()},'Cancel',back);
 $('teamName').value=draft.name;
 for(let f of $all('[data-name]'))f.value=draft.names[+f.dataset.name];
 for(let f of $all('[data-num]')){let j=+f.dataset.num;f.value=draft.nums[j];
 f.onfocus=()=>f.select();f.onchange=()=>{let n=parseInt(f.value,10);if(n>0&&n<100){let other=draft.nums.indexOf(n);if(other>=0&&other!==j)draft.nums[other]=draft.nums[j];draft.nums[j]=n}for(let g of $all('[data-num]'))g.value=draft.nums[+g.dataset.num]}}
 for(let f of $all('#details input'))f.addEventListener('blur',()=>scrollTo(0,0)); // the iPad keyboard can leave the page shifted
 for(let b of $all('[data-player]'))b.onclick=()=>{read();let j=+b.dataset.player,y=$('modal').querySelector('section').scrollTop;if(squad.includes(j))squad=squad.filter(k=>k!==j);else if(squad.length<3)squad.push(j);draw();$('modal').querySelector('section').scrollTop=y}
 };draw()
}
