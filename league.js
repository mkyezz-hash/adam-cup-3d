'use strict';
const grounds=['Adam Arena','Royal Park','Desert Crown'],clubs=['Academy','Harbour FC','Kings Athletic','Capital Stars','United XI','World Select'];
const standKit=[0x1264e4,0x7c1926,0xd78d26],extras=group(),styles=[group(),group(),group()];
function beam(g,a,b,r,c){let d=b.clone().sub(a),mid=b.clone().add(a).multiplyScalar(.5);let m=box(g,c,mid.x,mid.y,mid.z,r,d.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
function staff(g,x,y,z,color,sit,photo){
 let skin=rnd()<.55?0xc38260:0x78412b,h=sit?.58:.89;
 for(let s of [-1,1]){
 let knee=V(x+s*.12,y+.45,z+(sit?.38:0));beam(g,V(x+s*.1,y+h,z),knee,.16,navy);beam(g,knee,V(knee.x,y+.04,knee.z+.09),.13,navy);
 beam(g,V(x+.18*s,y+h+.43,z),V(x+.18*s,y+h+.21,z+.12),.12,color);beam(g,V(x+.18*s,y+h+.21,z+.12),V(x+s*.1,y+h+(photo?.61:.05),z+.28),.085,skin)}
 oval(g,color,x,y+h+.23,z,.235,.341,.144);oval(g,skin,x,y+h+.67,z,.101,.137,.107);oval(g,0x26180f,x,y+h+.74,z,.109,.079,.112);
 if(photo){box(g,navy,x,y+h+.68,z+.167,.27,.14,.14);box(g,white,x,y+h+.68,z+.34,.11,.11,.29)}
}
for(let s of [-1,1]){
 let x=6.25*s;box(extras,navy,x,1.07,-15.18,6,2.1,.2);box(extras,navy,x,2.16,-14.68,6.15,.13,1.35);
 for(let i=0;i<6;i++){let xx=x-2.25+i*.9;box(extras,0x364c73,xx,.46,-14.83,.78,.11,.61);staff(extras,xx,0,-14.84,s<0?0x2481df:0xbe2930,true,false)}
 staff(extras,x-s*3.47,0,-13.88,navy,false,false);staff(extras,s*17.6,0,-13.5,0xefd748,true,true);
 for(let j=0;j<3;j++)staff(extras,s*(18.7+j*.9),0,-14.5,0x174463,true,j!==1);
 box(extras,white,x,.014,-12.9,7.7,.025,.055);
 box(extras,0x556376,1.63*s,1.38,-15.3,.23,2.76,1.18)
}
box(extras,0x040b17,0,1.28,-15.2,3.23,2.56,.24);box(extras,0xccccdf,0,2.68,-15.18,3.5,.15,1.15);
for(let j=-9;j<=9;j++){
 let x=j*3.2;
 beam(extras,V(x,13.5,-14),V(x+1.6,14.46,-14),.1,0x96acbb);beam(extras,V(x+1.6,14.46,-14),V(x+3.2,13.5,-14),.1,0x96acbb);
 box(styles[0],standKit[0],x,7.66,-21.94,3.2,.46,.34);
 box(styles[1],standKit[1],x,8.36,-21.6,3.2,1.2,.6);box(styles[1],0xb84d34,x,13.56,-12,3.17,1.15,3.8);
 beam(styles[1],V(x,1.42,-16.86),V(x,13.52,-13.97),.13,0xe4d4bc);
 for(let l=0;l<8;l++){let u=x+l*.4,h=1.4+.88*Math.cos(u*1.06);box(styles[2],l%2?0xd89531:0xfed27d,u,13.8-h/2,-12.3,.288,h,.3);box(styles[2],0xe7ac49,u,7.89,-21.6,.25,.85,.18)}
}
for(let j=-25;j<25;j+=2.8)for(let s of [-1,1]){
 let x=j,z=s*11.98;for(let n=0;n<10;n++)box(extras,n%2?0x576d27:0x3f752d,x+rnd()*1.6,.008,z+rnd()*.14,.025,.075,.025)
}
batch(extras);styles.forEach(batch);
let official=group();staff(official,0,0,0,0xffe900,false,false);batch(official);
let fans=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshLambertMaterial(),740),dummy=new T.Object3D();
let n=0;for(let row=0;row<5;row++)for(let i=-37;i<37;i++){
 let x=i*.75+rnd()*.14,y=1.95+row*.6+rnd()*.18,z=-16.76-row*.69;
 for(let head of [false,true]){dummy.position.set(x,y+(head?.36:0),z);dummy.scale.set(...(head?[.123,.156,.13]:[.253,.313,.17]));dummy.updateMatrix();fans.setMatrixAt(n,dummy.matrix);fans.setColorAt(n++,new T.Color(head?(rnd()<.45?0x704630:0xb88568):[0x125ad4,0x293656,0xf0f2f1,0x831931,0x3162b4][~~(rnd()*5)]))}}
scene.add(fans);
function venue(){
 styles.forEach((g,i)=>g.visible=i===profile.ground);
 for(let [p] of spectators)p.material.color.setHex([0xe0eafa,0xffe2cf,0xffdda6][profile.ground]);
 if(profile.ground===2){sun.color.setHex(profile.night?0xffecbe:0xffdfad);scene.fog.color.setHex(profile.night?0x241d40:0xf3cfac)}
 else if(profile.ground===1)scene.fog.density=profile.night?.021:.013;
}
function environment(dt){
 fans.visible=quality!==0;fans.position.y=Math.sin(elapsed*5)*(state==='goal'?.168:.023);banner.map.offset.x=(elapsed*.045)%1;banner.map.wrapS=T.RepeatWrapping;
 official.visible=entry<=0&&profile.rules===1&&!shootout&&!trainingMode&&state==='play';
 if(official.visible){official.position.lerp(V(ball.x*.55,0,clamp(ball.z*.5-5,-10,6)),1-Math.exp(-dt*2));official.rotation.y=Math.atan2(ball.x-official.position.x,ball.z-official.position.z)}
}
let summary,half,freeze=0,playType='',lastTouch=-1,style=0,spin=0,airtime=0,dynamicLevel=0,red=[],yellow=[],foulClock=0,formation,entry=0,angleChoice=0;
function newFixture(){
 half=1;freeze=0;playType='';lastTouch=-1;spin=0;airtime=0;foulClock=0;red=[];yellow=[];entry=0;angleChoice=0;
 summary={pos:[0,0],goals:Array(10).fill(0),shots:[0,0],passes:[0,0],wins:Array(10).fill(0),saves:[0,0],cards:[0,0],corners:[0,0]};
 dynamicLevel=profile.adapt?clamp((profile.form||0)*.13,-.45,.48):0;
 style=Math.max(0,teams.indexOf(opponent))%3;
 formation=profile.squad||[0,1,2];
 $('formation').hidden=true;$('angle').hidden=true;
}
function lineup(){
 let team=mode==='career'?clubs[profile.club]:'ADAM FC';let names=['Noah','Omar','Lucas','Kai','Zayd','Leo'];
 return '<div class="summary">'+grounds[profile.ground]+' · '+['Press','Counter','Possession'][style]+' opposition<br><b>'+team+' &nbsp; v &nbsp; '+opponent.toUpperCase()+'</b><br>1 Sam &nbsp; 7 '+names[formation[0]]+' &nbsp; 8 '+names[formation[1]]+' &nbsp; 9 '+names[formation[2]]+' &nbsp; 10 Adam'+(mode!=='career'||profile.level>=2?' (C)':'')+'</div>'
}
function sheet(){
 let s=summary,ratio=Math.round(100*s.pos[0]/(s.pos[0]+s.pos[1]||1)),ratings=players.map((p,i)=>Math.min(10,6+s.goals[i]*1.45+s.wins[i]*.16+(i%5===0?s.saves[i>=5?1:0]*.33:0)-(yellow.includes(i)?.5:0)-(red.includes(i)?2:0)));
 let best=ratings.indexOf(Math.max(...ratings));if(state==='end'&&best===4){profile.awards++;save()}let shirt=i=>i%5?6+i%5:1;
 return '<div class="matchStats">'+[['Possession',ratio+'%',(100-ratio)+'%'],['Shots',...s.shots],['Passes',...s.passes],['Saves',...s.saves],['Corners',...s.corners],['Cards',...s.cards]].map(([k,a,b])=>'<div><b>'+a+'</b>'+k+'<b>'+b+'</b></div>').join('')+'</div><div class="summary">Player of the match · <b>'+(best===4?'Adam':(best<5?'ADM ':opponent+' ')+shirt(best))+' &nbsp; '+ratings[best].toFixed(1)+'</b><small>Adam FC ratings &nbsp; '+ratings.slice(0,5).map((r,i)=>shirt(i)+' / '+r.toFixed(1)).join(' &nbsp; ')+'</small></div>'
}
function interval(){
 half=2;left=60;state='break';release();sound('start');
 popup('HALF TIME','<div class="summary">Adam FC &nbsp; '+score.join(' – ')+' &nbsp; '+opponent+'</div>'+sheet(),'SECOND HALF',()=>{$('modal').hidden=true;restartSide(1);state='play';sound('start')})
}
function restartSide(team){
 reset(team);for(let j of red)players[j].root.visible=false;
 if(red.includes(owner)){owner=nearest(team?6:1);if(!team)active=owner;players[owner].x=team?.6:-.6;players[owner].z=0}
 if(red.includes(active))active=nearest(1);
 spin=0;lastTouch=owner
}
function setPiece(type,side,x,z){
 release();playType=type;freeze=1.45;spin=0;lastPass=false;hold=0;restart=1.1;assist=-1;
 ball.x=clamp(x,-21.45,21.45);ball.z=clamp(z,-11.45,11.45);ball.h=ball.vx=ball.vz=ball.vy=0;
 let id=type==='Goal kick'?side*5:nearest(side?6:1);if(type==='Throw-in')ball.h=1.7;owner=id;attacking=!side;active=side?nearest(1):id;manual=.8;
 for(let p of players){
 p.carry=false;p.kick=p.slide=p.vx=p.vz=p.speed=0;
 if(p.i===id){p.x=ball.x;p.z=ball.z;p.angle=Math.atan2((side?-15:15)-p.x,-p.z);continue}
 if(dist(p,ball)<3){p.x=clamp(p.x+(side?-3:3),-20,20);p.z=clamp(p.z*.7,-10,10)}
 }
 lastTouch=id;sound('start');message(type+' · '+(side?opponent:'Adam FC'),1.5)
}
function offField(){
 let side=lastTouch>=5?1:0;
 if(Math.abs(ball.z)>12.06){
 if(profile.rules&&!trainingMode){setPiece('Throw-in',1-side,ball.x,ball.z);return true}
 ball.vz*=-.72;ball.z=clamp(ball.z,-11.91,11.91)
 }
 if(Math.abs(ball.x)<21.84)return false;
 let front=Math.sign(ball.x),depth=Math.abs(ball.x)-22;
 if(Math.abs(depth)<.22&&(Math.abs(Math.abs(ball.z)-3.25)<.18&&ball.h<2.42||Math.abs(ball.h-2.30)<.16&&Math.abs(ball.z)<3.3)){
 ball.vx*=-.74;ball.vz+=front*2;ball.x=front*21.72;sound('kick');return true}
 if(depth<=0)return false;
 if(Math.abs(ball.z)<3.16&&ball.h<2.27){goal();return true}
 if(mode==='shooting'){drill();return true}
 if(profile.rules&&!trainingMode){
 let defender=front>0?1:0;
 if(side===defender){summary.corners[1-side]++;setPiece('Corner',1-side,front*21.4,Math.sign(ball.z||1)*11.42)}
 else setPiece('Goal kick',defender,front*19,0);
 return true
 }
 ball.x=front*21.91;ball.vx*=-.68;return false
}
function foul(j){
 if(foulClock>0||!profile.rules||trainingMode||red.length>=2)return;
 foulClock=3;cue(players[j],'appeal',1.39);let sent=yellow.includes(j);if(sent)red.push(j);else yellow.push(j);
 summary.cards[j<5?0:1]++;if(sent)players[j].root.visible=false;
 setPiece('Free kick',j<5?1:0,ball.x,ball.z);message((sent?'RED':'YELLOW')+' CARD · '+(j<5?'ADM':opponent)+' '+(j%5+6)+'  /  Free kick',2.5)
}
function contact(p,dt){
 let angle=p.angle,pace=p.speed,reach=.35+.041*pace,beat=Math.sin(p.phase*2),phase=.5+.5*beat;reach+=p.i===4?-.044:.012;
 let x=p.x+Math.sin(angle)*(reach+.095*phase)+.115*Math.cos(angle)*Math.cos(p.phase),z=p.z+Math.cos(angle)*(reach+.095*phase)-.115*Math.sin(angle)*Math.cos(p.phase);
 
 if(p.carry||p.i%5===0)return;
 let spring=70+phase*165,damper=Math.exp(-dt*19);
 ball.vx=(ball.vx-p.vx)*damper+p.vx+(x-ball.x)*spring*dt;
 ball.vz=(ball.vz-p.vz)*damper+p.vz+(z-ball.z)*spring*dt;
 ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;ball.h*=Math.exp(-dt*11);
 if(dist(ball,p)>1.36+(mode==="career"&&owner===4?profile.skills[3]*.1:0)&&hold>.26){owner=-1;last=p.i;lock=.12;lastPass=false;ball.vy=.24}
}
