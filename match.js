'use strict';
let state='menu',active=4,owner=4,last=-1,lock=0,hold=0,left=120,score=[0,0],countdown=0,dir={x:0,z:0},running=false,mute=profile.muted,ac,stickId=null,runId=null,keys={},target=V(),elapsed=0;
let ball={x:0,z:0,vx:0,vz:0,h:0,vy:0},home=[[-HL+1.2,0],[-15.5,0],[-8,-8.8],[-8,8.8],[-.65,0]];
const dist=(a,b)=>hyp(a.x-b.x,a.z-b.z),opp=i=>i>=5;
function reset(team=0){clearMotion();clearKeepers();clearAI();clearAdam();clearBall();
 players.forEach(p=>{let [x,z]=home[p.i%5];Object.assign(p,{x:opp(p.i)?-x:x,z,angle:opp(p.i)?-pi/2:pi/2,speed:0,kick:0,phase:0,vx:0,vz:0,dive:0,slide:0,trick:0,cheer:false,carry:false,side:1,react:0,rootVisible:true})});
 players[team?4:9].x=team?-5.4:5.4;owner=team?9:4;attacking=!team;assist=-1;manual=0;historyFrames=[];netTime=0;restart=1.5;possession=team;for(let p of players)p.root.visible=true;last=-1;lock=hold=0;active=4;Object.assign(ball,{x:0,z:0,h:0,vy:0,vx:0,vz:0});target.set(0,0,0)
}
function audio(){try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}}
const clapAt=t=>{let b=t%1.3,h=0;for(let k of [0,.22,.44,.76,.98])if(b>=k)h=Math.exp(-(b-k)*46);return h}; // the crowd claps in rhythm
function sound(type){
 if(!ac||mute)return;
 let duration=type==='goal'?1.6:type==='claps'?2.6:type==='zap'?.8:type==='kick'?.15:.36,samples=ac.createBuffer(1,Math.floor(duration*ac.sampleRate),ac.sampleRate),buf=samples.getChannelData(0),sm=0;
 for(let i=0;i<buf.length;i++){let t=i/ac.sampleRate,n=Math.random()*2-1;sm+=.19*(n-sm);buf[i]=type==='zap'?(n*.35*(Math.sin(t*210+Math.sin(t*61)*9)>.2?1:.15)+.22*Math.sin(t*(900-t*700)))*Math.min(1,t*60)*Math.exp(-4.5*t):type==='claps'?clapAt(t)*n*.5:type==='goal'?sm*.65*Math.min(1,t*7)*(1-t/duration):type==='kick'?(.48*Math.sin(t*605)+n*.2)*Math.exp(-33*t):.09*Math.sin(t*15200+Math.sin(t*470)*2)*Math.min(1,t*140,(duration-t)*30)}
 let src=ac.createBufferSource();src.buffer=samples;src.connect(ac.destination);src.start()
}

let mode='quick',attacking=true,manual=0,assist=-1,netTime=0,netDirty=false,historyFrames=[],restart=0,possession=0,lastPass=false,trainingMode=false,progress=0,goalMax=0,opponent='Rockets',winner=false,shootout=false,penTurn=0,pens=[0,0],penClock=0,penAim=0,penDive=0,penScored=false,penStart,penTarget,penReady=false,penDone=false,noticeTime=0,holdBtn=null,queued=null,block=0,scorer=4,replay=[],timer=0,lastSample=0,goalTeam=0,showCup=false,lastTick=0;
let gates=group();for(let s of [-1,1]){mesh(gates,new T.CylinderGeometry(.05,.21,.56,10),0xff5821,0,.28,s*1.75);box(gates,white,0,.28,s*1.75,.26,.08,.26)}gates.visible=false;
function message(s,seconds=1.6){$('notice').textContent=s;noticeTime=seconds}
function release(){
 dir={x:0,z:0};running=false;stickId=runId=null;keys={};$('stick').firstChild.style.transform='';$('run').classList.remove('held');holdBtn=null;$('meter').hidden=true;queued=null
}
function start(which){
 if(which!=='cup')tour='';mode=which;wear(tour?cupNow().me:which==='career'?clubs[profile.club]:'');
 players[4].root.getObjectByName('captain').visible=which!=='career'||profile.level>=2;
 mode=which;newFixture();$('modal').classList.remove('cupView');audio();terrace();release();hidePlay();reset();showCup=false;trophy.visible=false;gates.visible=false;
 opponent=mode==='career'&&profile.level===5?'World Stars':mode==='cup'?cupNow().teams[1]:mode==='career'?teams[profile.wins%7]:'Rockets';
 style=Math.max(0,(TOURS[tour]?.rivals||teams).indexOf(opponent))%3;strip(opponent);
 trainingMode=['passing','dribble','shooting'].includes(mode);progress=0;goalMax=mode==='passing'?4:3;
 left=trainingMode?30:120;score=[0,0];state='play';$('menu').hidden=$('modal').hidden=true;$('hud').hidden=false;shootout=false;block=0;
 if(mode==='penalty')beginPens();else if(trainingMode)drill();else message((mode==='cup'?opponent+'  ·  ':'')+'Attack right   →'+(profile.solo?'  ·  You are '+mateName(4):''),2.4);
 if(['cup','career'].includes(mode)){entry=3.2;$('formation').hidden=false;$('formation').innerHTML=lineup()+'<small>Tap to skip</small>';$('formation').onclick=()=>{entry=0;$('formation').hidden=true}}
 sound('start');
}
function drill(){
 reset();state='play';release();hidePlay();
 for(let p of players)p.root.visible=mode==='passing'?p.i<5&&p.i>0:p.i===4||(mode==='shooting'&&p.i===5);
 if(mode==='dribble'){players[4].x=-12;gate()}
 else if(mode==='shooting'){players[4].x=EX+[10,13,12][progress%3];players[4].z=[0,4,-4][progress%3];players[5].z=[0,.7,-.7][progress%3]}
 ball.x=players[4].x+.5;ball.z=players[4].z;target.set(ball.x*.78,0,ball.z*.7);message({dribble:'Run between the cones',passing:'Aim and pass to a teammate',shooting:'Beat the keeper'}[mode])
}
function gate(){gates.visible=true;gates.position.set(...[[-6,0,-3],[1,0,3],[9,0,-1]][progress])}
function finish(won=score[0]>score[1]){
 state='end';release();gates.visible=false;hidePlay();sound('start');
 let title=won?'YOU WIN!':score[0]===score[1]&&!shootout?'DRAW':'FULL TIME',extra='',next='PLAY AGAIN',fn=()=>start(mode);
 if(trainingMode){won=progress>=goalMax;title=won?'MEDAL WON!':'KEEP GOING';if(won)profile.drills++;extra=progress+' / '+goalMax+' completed';next='TRY AGAIN'}
 else{
 if(won)profile.wins++;
 extra=us()+'   '+score.join(' – ')+'   '+opponent+(shootout?' · Pens '+pens.join(' – '):'');
 if(mode==='penalty'){title=won?'YOU WIN!':'SHOOTOUT OVER';extra=us()+'   '+pens.join(' – ')+'   Rockets'}
 if(mode==='cup'){
 let cup=cupNow();
 if(won&&cup.round<2){
 let nextTeams=[cup.teams[0]];for(let j=2;j<cup.teams.length;j+=2)nextTeams.push(cup.teams[j+Math.floor(Math.random()*2)]);
 setCup({...cup,round:cup.round+1,teams:nextTeams});next='NEXT ROUND';fn=()=>cupScreen();title='THROUGH!'
 }else{setCup(null);fn=()=>cupScreen();next='NEW CUP';if(won){profile.cups++;if(tour)profile.titles[tour]++;title=tour==='wc'?'WORLD CHAMPIONS!':'CHAMPIONS!';showCup=true;reset();players.forEach(p=>p.root.visible=p.i===4);players[4].angle=.1;players[4].cheer=true;trophy.visible=true;trophy.scale.setScalar(.7);trophy.position.set(-.65,1.89,.09);$('hud').hidden=true;state='trophy';sound('goal')}}}
 if(mode==='career'){if(profile.level===5&&won){profile.world++;profile.cups++;title='WORLD CHAMPION!'}let xp=25+score[0]*10+(won?25:0);profile.xp+=xp;profile.level=Math.min(5,Math.floor(profile.xp/100));extra+='<br>+'+xp+' XP · Level '+(profile.level+1);next='CAREER';fn=career}
 }
 if(!trainingMode&&!shootout){profile.form=clamp((profile.form||0)*.64+(score[0]-score[1]),-4,4)}save();popup(title,'<div class="summary">'+extra+'</div>'+(!trainingMode&&mode!=='penalty'&&!showCup?sheet():''),next,fn);if(showCup)$('modal').classList.add('cupView')
}
function pause(){if(['play','pen'].includes(state)){let prev=state;state='pause';popup('TIME OUT','<div class="summary">'+us()+' &nbsp; '+score.join(' – ')+' &nbsp; '+opponent+'</div>Hold Shoot for power. Slide your thumb up to chip, down for a low shot or sideways to curl.<br>Hold Pass for a through ball or swipe up to lob.','RESUME',()=>{state=prev;$('modal').hidden=true})}}
$('play').onclick=()=>start('quick');$('pause').onclick=pause;$('guide').onclick=controls;$('settings').onclick=settings;$('club').onclick=club;$('modes').onclick=modes;$('team').onclick=()=>teamScreen();
function muteLabel(){$('mute').textContent=mute?'×':'♫'}muteLabel();
$('mute').onclick=()=>{audio();profile.muted=mute=!mute;save();muteLabel();if(!mute)sound('kick');};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('blur',pause);
function aim(e){let b=$('stick').getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,d=Math.max(hyp(x,z),b.width*.31);dir={x:x/d,z:z/d};$('stick').firstChild.style.transform='translate('+dir.x*b.width*.27+'px,'+dir.z*b.width*.27+'px)'}
$('stick').onpointerdown=e=>{if(stickId!==null)return;stickId=e.pointerId;e.currentTarget.setPointerCapture(stickId);aim(e)};
$('stick').onpointermove=e=>{if(e.pointerId===stickId)aim(e)};
$('run').onpointerdown=e=>{runId=e.pointerId;e.currentTarget.setPointerCapture(runId);running=true;$('run').classList.add('held')};

function up(e){
 if(e.pointerId===stickId){stickId=null;dir={x:0,z:0};$('stick').firstChild.style.transform=''}
 if(e.pointerId===runId){running=false;runId=null;$('run').classList.remove('held')}
 if(holdBtn&&e.pointerId===holdBtn.id){let h=holdBtn;holdBtn=null;$('meter').hidden=true;if(e.type==='pointerup')act(h.name,(performance.now()-h.at)/1000,h.y-e.clientY,h.attack,e.clientX-h.x)}
}
for(let name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,up);
for(let name of ['shoot','pass','skill'])$(name).onpointerdown=e=>{
 if(state!=='play')return;e.currentTarget.setPointerCapture(e.pointerId);holdBtn={name,id:e.pointerId,x:e.clientX,y:e.clientY,up:0,side:0,at:performance.now(),attack:attacking}
};
window.addEventListener('pointermove',e=>{if(holdBtn&&e.pointerId===holdBtn.id){holdBtn.up=holdBtn.y-e.clientY;holdBtn.side=e.clientX-holdBtn.x}});
onkeydown=e=>{if(e.target.matches?.('input')){if(e.code==='Enter')e.target.blur();return}keys[e.code]=true;if(e.repeat)return;if(e.code==='Enter')$('modal').hidden?(state==='menu'&&start('quick')):$('resume').click();if(e.code==='KeyP')state==='pause'?$('resume').click():pause();if(e.code==='Space'||e.code==='KeyE'||e.code==='KeyQ')act(e.code==='Space'?'shoot':e.code==='KeyE'?'pass':'skill',.25,0,attacking)};
onkeyup=e=>keys[e.code]=false;
function act(name,duration,swipe,attack,side=0){
 if(setUp&&state==='play'){setAct(name,duration);return}
 if(pending||state!=='play'||mode==='dribble'||freeze>0||entry>0)return;
 if(mode==='passing'&&name!=='pass'||mode==='shooting'&&name!=='shoot')return;
 let p=players[active];
 if(attack&&mateHas()){callFor(name);return}
 if(attack){
 if(owner===0&&players[0].carry){ // Adam restarts play from his keeper's hands
 if(name==='skill')return;if(players[0].dive||hold<.45){queued={name,duration,swipe,side,t:1.1};return}
 kick(name==='shoot'?'punt':swipe>30||duration>.31?'lob':'pass');return}
 if(owner<0&&attacking){queued={name,duration,swipe,side,t:landing?1.1:name==='pass'&&lastPass?1.5:.38,first:name==='pass'&&lastPass&&last>0&&last<5};return}
 if(owner<1||owner>=5)return;
 if(name==='shoot'){let type=flick(swipe,side),power=clamp(duration/.78,.19,1);if(!type&&owner===4&&boltReady()&&power>.6)type='bolt';kick('shot',power,null,type)}
 if(name==='pass')kick(swipe>30?'lob':duration>.31?'through':'pass',duration);
 if(name==='skill'&&duration<.35&&!p.trick&&block<=0&&trickWait<=0){let move=Math.abs(dir.z)>.54?'feint':running?'spin':'step';if(move==='spin')p.trick=.48;else cue(p,move,.47,dir.z>0?1:-1);block=.83;trickWait=1.35;if(players.some(q=>opp(q.i)&&q.root.visible&&dist(q,p)<2.6))charge(.06);p.vz=(p.z>0?-1:1)*5}
 }else if(!attacking){
 if(name==='pass'){if(!soloOn()){active=nearest(1,active);manual=1.1}}
 else if(name==='skill'&&block<=0){p.slide=.52;block=1.3;p.angle=Math.atan2(ball.x-p.x,ball.z-p.z)}
 else if(name==='shoot')standTackle(p)
 }
}
function take(i){
 let was=owner,pass=was<0&&lastPass;shotKind='';lastTouch=i;spin=0;airtime=0;
 if(was>=0&&opp(was)!==opp(i)){summary.wins[i]++;players[was].sulk=1.3}
 if(was<0&&i%5===0&&hyp(ball.vx,ball.vz)>9&&!(lastPass&&last>=0&&opp(last)===opp(i)))summary.saves[+opp(i)]++;
 let impact=hyp(ball.vx,ball.vz);
 if(was<0&&impact>12&&i%5!==0&&!trainingMode&&!lastPass){
 deflect(players[i]);return
 }
 if(pass&&i%5)firstTouch(players[i],impact);else{ball.vx=players[i].vx;ball.vz=players[i].vz}
 let same=last>=0&&opp(i)===opp(last);
 if(was<0&&same&&last!==i&&lastPass){
 assist=last;if(i<5&&i>0)charge(.05);
 if(mode==='passing'){progress++;sound('start');if(progress===goalMax){finish();return}}
 }else if(!same||was>=0)assist=-1;
 passTo=null;owner=i;attacking=i<5;hold=0;manual=0;ball.h=ball.vy=0;lastPass=false;restart=0;
 if(i>0&&i<5)active=pilot(i);
 if(mode==='shooting'&&i===5){drill();return}
 if(i%5===0){let k=players[i];k.carry=true;k.gk.wait=.9+Math.random()*.8;k.gk.claim=false;if(!k.dive&&k.anim?.name!=='claim')cue(k,'catch',.45);if(i===0)message(mateName(0)+' has it  ·  '+(soloOn()?'CALL for it':'THROW or KICK'),1.7)}
 else if(!players[i].slide)cue(players[i],was>=0?'poke':same?'trap':'intercept',.31,players[i].lead);
 if(was>=0&&was!==i&&!players[was].slide)cue(players[was],players[i].slide?'fall':'stumble',players[i].slide?.86:.33);if(queued&&i>0&&i<5){let q=queued;queued=null;if(q.first&&oneTwo?.t>0&&oneTwo.p.i!==i&&!soloOn())wall={i,t:1.1,look:0};else act(q.name,q.duration,q.swipe,true,q.side)}
}
function kick(kind,power=.6,air=null,type=''){
 if(owner<0||pending)return;
 let p=players[owner],cpu=opp(owner),shot=kind==='shot',x=cpu?-HL:HL,z=players[cpu?0:5].z>=0?-2.38:2.38;
 let skill=profile.difficulty,mate=null;shotKind='';
 if(shot)summary.shots[+cpu]++;else summary.passes[+cpu]++;
 lastTouch=owner;airtime=0;spin=0;
 if(shot&&!air&&!trainingMode){if(cpu)type=rivalShot(p,skill);else if(!type&&running&&Math.abs(dir.z)<.4&&power>.56&&keeperOut(false)>4.4&&HL-p.x>7)type='chip'}
 if(shot&&type){
 let r=trickShot(p,type,power,cpu);shotKind=type;spin=r.turn;plan=passTo=null;if(type==='bolt'){bolt.charge=0;bolt.told=false;message('⚡  LIGHTNING SHOT  ⚡',1.3);sound('zap')}else if(!cpu)message(SHOTNAME[type]+(type==='low'?' SHOT':''),.7);
 queueStrike(p,'shot',true,power,r.angle,r.speed,r.range,r.vertical,null,r.name);return}
 if(shot){
 if(cpu)z+=(Math.random()-.5)*(2.6-skill*.7);else if(Math.abs(dir.z)>.55)z=2.5*Math.sign(dir.z);
 else if(!trainingMode)z*=.55+.45*power;
 if(!trainingMode){
 let pressure=players.some(r=>r.root.visible&&opp(r.i)!==cpu&&dist(r,p)<1.53);
 let error=(Math.random()-.5)*(.41+(air?1.7:0)+Math.max(0,Math.abs(x-p.x)-11)*.115+(pressure?1.24:0)+p.speed*.063);
 z+=error*(cpu?1.2:profile.difficulty===0?.61:1);
 spin=(cpu?.26:dir.z*.52)*Math.min(1,Math.abs(x-p.x)/13);
 z-=spin*Math.abs(x-p.x)*.22
 }
 if(!cpu&&owner===4&&power>.86){message(mateName(4).toUpperCase()+'  /  POWER SHOT',1)}
 }else{
 let best=-Infinity,aimed=!cpu&&hyp(dir.x,dir.z)>.15;
 for(let q of players){
 if(q===p||opp(q.i)!==cpu||q.i%5===0||!q.root.visible||wish&&q!==wish)continue;
 let d=dist(q,p),s=kind==='lob'&&p.carry&&!aimed?spaceAt(q,+cpu)*2-Math.abs(d-13)*.2:kind==='punt'?d*.5+spaceAt(q,+cpu)*1.1+(aimed?14*(dir.x*(q.x-p.x)+dir.z*(q.z-p.z))/(d||1):0):passScore(p,q,aimed),lead=.12+d/(10+d*.45)*.5;
 if(s>best){best=s;mate=passTo=q;x=clamp(q.x+q.vx*lead+(kind==='through'?cpu?-4.1:4.1:0),-HL+2,HL-2);z=clamp(q.z+q.vz*lead,-HW+1,HW-1);if(!cpu){active=pilot(q.i);manual=Math.max(.9,d/(10+d*.45)*1.3+.25)}}
 }}
 if(plan&&!shot){x=plan.x;z=plan.z}
 let lead=null;if(mate&&!plan&&!cpu&&!shot&&!trainingMode&&!p.carry&&!playType&&kind!=='punt'){
 if(kind==='through'){lead=leadPass(p,mate);let up=wish&&leadPass(p,mate,true);if(up&&up.safe>lead.safe+.1){x=up.x;z=up.z;lead=lofted(p,up);kind='lob'}else{x=lead.x;z=lead.z}}else if(kind==='lob'){if(power>.31){lead=leadPass(p,mate,true);x=lead.x;z=lead.z}lead=lofted(p,{x,z})}giveAndGo(p)}
 let angle=Math.atan2(x-p.x,z-p.z),vx=Math.sin(angle),vz=Math.cos(angle),range=hyp(x-p.x,z-p.z);
  let speed=shot?(cpu?18+skill*3.2:19+power*10+(owner===4&&power>.86?4:0)+(mode==='career'&&owner===4?profile.level*.65:0)):Math.min(22,10+range*.45);
 if(kind==='lob')speed=Math.max(7,range*(p.carry?.68:.86));if(kind==='punt')speed=clamp(range*.6,9,21);
 if(lead?.v)speed=lead.v;
 if(mode==='career'&&!cpu)speed*=1+(shot?profile.skills[0]:profile.skills[2])*.035;
 let vertical=air==='header'?-.38:air?1.8:shot?2.6+power*2.56:kind==='lob'?6.6:kind==='punt'?7.7:1.15;
 if(lead&&!lead.v){angle=Math.atan2(lead.vx,lead.vz);speed=hyp(lead.vx,lead.vz);vertical=lead.vy}
 if(plan?.h&&!shot){let r=aimBall({x:p.x,z:p.z,h:.02},plan,clamp(range*.85,10,19),0);angle=Math.atan2(r.vx,r.vz);speed=hyp(r.vx,r.vz);vertical=r.vy}
 if(cpu||soloOn()){if(shot)passTo=null;else{if(plan)passTo=plan.q;if(passTo?.i%5&&passTo.i!==pilot(-1))job(passTo,'receive',x,z,7)}}
 plan=null;
 queueStrike(p,kind,shot,power,angle,speed,range,kind==='throw'?1.34:vertical,air);

}
function nearest(first,skip=-1){let n=-1,d=Infinity;for(let i=first;i<first+4;i++){let v=dist(players[i],ball);if(i!==skip&&v<d&&players[i].root.visible){n=i;d=v}}return n<0?first:n}
function step(dt){
 if(state!=='play')return;
 if(entry>0||contactFrame)return;
 if(freeze>0){if(setUp){setTick(dt);return}freeze-=dt;if(freeze<=0){let type=playType;playType='';(mateHas()?mateKick:kick)(type==='Throw-in'?'throw':type==='Corner'?'lob':type==='Free kick'&&Math.abs(players[owner].x)>HL-10?'shot':'pass');}return}
 if(!pending&&!trainingMode&&left<=60&&half===1){interval();return}
 if(owner>=0)summary.pos[+opp(owner)]+=dt;
 foulClock-=dt;airtime+=dt;
 if(!pending&&(left-=dt)<=0){left=0;if(mode==='cup'&&score[0]===score[1])beginPens();else finish();return}
 call.pass-=dt;call.shoot-=dt;lock-=dt;hold+=dt;manual-=dt;block-=dt;trickWait-=dt;restart-=dt;
 if(queued&&(queued.t-=dt)<=0)queued=null;if(oneTwo&&(oneTwo.t-=dt)<=0)oneTwo=null;
 let pressure=running||keys.ShiftLeft||keys.ShiftRight,diff=clamp(profile.difficulty+dynamicLevel,0,2.5);
 if(owner>0&&owner<5&&!pending)active=pilot(owner); // during a pass wind-up control has already moved to the receiver
 else if(!trainingMode&&!soloOn()&&manual<=0&&(!attacking||owner<0&&lock<0&&hyp(ball.vx,ball.vz)<13)){
 let close=nearest(1);if(dist(players[active],ball)>dist(players[close],ball)+1.35)active=close}
 landing=null;if(owner<0&&(ball.h>.7||ball.vy>3)){let q=ballPath(1.8),n=q.findIndex((r,k)=>r.h<1.45&&k&&q[k-1].h>=r.h);if(n>=0)landing=q[n]}
 teamBrain(dt,diff);
 let chase=nearest(6),shield=holdBtn?.name==='skill'&&attacking&&owner===active&&performance.now()-holdBtn.at>160&&!holdBtn.spent,worn=(p,v)=>p.winded?Math.min(v,6.28):v;
 shieldFor=shield?shieldFor+dt:0;if(shieldFor>2.8)holdBtn.spent=true; // nobody holds a rival off for ever
 for(let p of players){
 if(!p.root.visible)continue;
 tickMotion(p,dt);if(pending?.p===p)continue;let oldSpeed=p.speed,oldHeading=p.angle;
 let i=p.i,cpu=opp(i),[x,z]=home[i%5],speed=4.45;
 if(cpu)x=-x;
 for(let field of ['kick','slide','dive','trick','react','duel','beat','numb','wall','runT','first'])p[field]=Math.max(0,p[field]-dt);
 if(i%5===0){[x,z,speed]=keeperBrain(p,dt,diff)
 }else if(i===active){
 if(pressure&&!attacking){x=ball.x;z=ball.z;speed=worn(p,8.15)}
 else if(owner<0&&lastPass&&attacking&&passTo===p&&p.i!==last){ // the receiver runs onto the pass; the stick only bends his run
 let q=meetAt(p,7.4),l=hyp(q.x-p.x,q.z-p.z)||1,s=hyp(dir.x,dir.z)*(l<1.2?.15:.5);x=q.x+dir.x*s*l*.6;z=q.z+dir.z*s*l*.6;speed=worn(p,7.6)}
 else if(owner<0&&lastPass&&attacking&&hyp(dir.x,dir.z)<.15&&!soloOn()){let q=landing||{x:ball.x+ball.vx*.12,z:ball.z+ball.vz*.12};x=q.x;z=q.z;speed=landing?7.6:6.4}
 else{x=p.x+dir.x*7;z=p.z+dir.z*7;speed=(shield?3.35:pressure?worn(p,i===owner?8.1:8.55):6.28)*Math.min(1,hyp(dir.x,dir.z))*(1+(mode==='career'&&i===4?(profile.level*.019+profile.skills[1]*.015):0))}
 }else if(i===owner){
 if((p.think=(p.think||0)-dt)<=0||!p.route){p.think=.14;p.route=dribbleSpot(p)}
 x=p.route.x;z=p.route.z;speed=cpu?skillOf(diff,[5.4,6.6,7.3])+(style===1?.4:0):6.3
 }else if(mode==='passing'){x=home[i][0];z=home[i][1]}
 else if(p.ai){
 let task=p.ai.job;x=p.ai.x;z=p.ai.z;speed=p.ai.speed;
 if(owner<0&&(task==='chase'||task==='receive')){x=clamp(ball.x+ball.vx*.22,-HL+1,HL-1);z=clamp(ball.z+ball.vz*.22,-HW+1,HW-1)}
 if(task==='support'&&owner>=0){ // run around the ball carrier, not through them
 let c=players[owner],ox=p.x-c.x,oz=p.z-c.z,gap=hyp(ox,oz)||1;
 if(gap<6){speed=Math.max(speed,6.6);let push=(6-gap)*3.4,far=hyp(x-p.x,z-p.z)||1,pull=Math.min(far,5)/far;x=clamp(p.x+(x-p.x)*pull+ox/gap*push,-HL+1.5,HL-1.5);z=clamp(p.z+(z-p.z)*pull+oz/gap*push,-HW+1,HW-1)}
 }
 if((cpu||soloOn())&&task==='receive'&&!landing&&owner<0){let q=cpu?meetBall(p):meetAt(p,7);x=q.x;z=q.z;speed=skillOf(diff,[6.2,7,7.6])}
 if(cpu&&task==='press'&&owner>0&&owner<5)[x,z,speed]=contain(p,players[owner],dt,diff);
 if(landing&&task==='receive'){x=landing.x;z=landing.z;speed=7.4}
 if(cpu&&task==='press'&&restart>0&&ball.x<1)speed=1;
 if(mode==='career'&&i<4){
 let role=formation[i-1];speed*=role===3?1.26:role===1?1.14:1;
 if(['support','shape','mark','protect'].includes(task)){x+=role===0?-2:role===5?3:role===4?-3:0;z*=role===2?.56:role===1?1.27:1;x=clamp(x,-HL+2,HL-2);z=clamp(z,-HW+1.2,HW-1.2)}
 }
 }else{x=p.x;z=p.z}
 // Players build up and shed speed; Adam's side of the controls stays far sharper than everyone else.
 if(p.wall>.95&&i%5&&!(i===active&&!cpu&&attacking)){x=p.x;z=p.z}
 if(p.beat>0)speed*=.45;if(i!==active&&i%5)speed=worn(p,speed);
 let me=i===active,grip=me?[38,48]:i%5?[13+diff,19]:[32,36],dx=x-p.x,dz=z-p.z,d=hyp(dx,dz);
 let v=me||!(i%5)?Math.min(d*6,speed):d<.25?0:Math.min(d*6,Math.sqrt(d*grip[1]*1.3),speed),ease=Math.min(1,dt*(me?14:9));
 if(p.anim?.name==='fall'){p.vx*=.9;p.vz*=.9}
 else if(p.slide){p.vx=Math.sin(p.angle)*14*p.slide;p.vz=Math.cos(p.angle)*14*p.slide}
 else if(p.dive>DIVE-.52){p.vx*=1-dt*2.6;p.vz*=1-dt*2.6}
 else if(p.dive>.12){p.vx*=.86;p.vz*=.86}
 else{
 let ax=(dx/(d||1)*v-p.vx)*ease,az=(dz/(d||1)*v-p.vz)*ease,limit=dt*grip[v<p.speed?1:0],k=Math.min(1,limit/(hyp(ax,az)||1));
 p.vx+=ax*k;p.vz+=az*k
 }
 p.x+=p.vx*dt;p.z+=p.vz*dt;
 p.z=clamp(p.z,i%5?-HW+.75:-8.8,i%5?HW-.75:8.8);p.x=clamp(p.x,-HL+.77,HL-.77);
 let a=hyp(p.vx,p.vz)>.39&&i%5?Math.atan2(p.vx,p.vz):owner===i?p.angle:Math.atan2(ball.x-p.x,ball.z-p.z);
 let marking=p.marking=!!(i%5)&&opp(i)===attacking&&dist(p,ball)<(p.marking?5.6:5)&&p.speed<(p.marking?6:5.2);
 if(marking)a=Math.atan2(ball.x-p.x,ball.z-p.z);if(shield&&i===owner)a=guardAngle(p,a);
 if(!p.kick&&!p.dive&&!p.slide){let turn=dt*(me?11:7.5);p.angle+=clamp(wrap(a-p.angle)*dt*15,-turn,turn)}
 p.speed=hyp(p.vx,p.vz);stamina(p,dt,i===active?pressure&&p.speed>3:p.speed>6.9);stride(p,dt,oldSpeed,oldHeading);p.jump=Math.max(0,(p.jump||0)-dt*1.38)
 }
 for(let p of players)for(let q of players)if(q.i<p.i&&p.root.visible&&q.root.visible){
 let d=dist(p,q);if(d<.8&&d>0){if(d<.48&&p.speed+q.speed>9&&!pending&&!p.anim&&!q.anim)cue(p,'stumble',.38);let f=(.8-d)/d*.45,dx=(p.x-q.x)*f,dz=(p.z-q.z)*f;if(pending?.p!==p){p.x+=dx;p.z+=dz}if(pending?.p!==q){q.x-=dx;q.z-=dz}}}
 if(owner>=0&&owner%5===0&&(players[owner].carry||pending))giveRoom(players[owner],dt);
 if(pending){if(pending.p.i%5===0)guard=.7;windup(dt);return}
 guard=Math.max(0,guard-dt);
 if(owner>=0){
 let p=players[owner];if(shield&&!p.anim)cue(p,'shield',.55);contact(p,dt);
 if(owner<0)return;
 if(owner>=5&&p.i%5&&dist(p,players[active])<.92&&players[active].slide>.17&&dist(players[active],ball)>1){foul(active);return}
 if(owner>0&&owner<5&&diff>0&&hold>1.3&&dist(p,players[chase])<.9&&players[chase].x<p.x&&Math.random()<dt*.3){foul(chase,Math.random()<.35);return}
 if(p.carry){ball.h=1.12;ball.x=p.x+(owner===0?.34:-.34);ball.z=p.z;p.angle=owner===0?pi/2:-pi/2}
 if(owner%5===0)keeperRestart(p);
 else if(owner>=5&&hold>.4){let choice=rivalChoice(p,diff);if(choice)kick(choice)}
 else if(mateHas()){let choice=mateChoice(p);if(choice)mateKick(choice)}
 returnBall(dt);if(pending)return;
 if(mode==='dribble'&&Math.abs(ball.x-gates.position.x)<.72&&Math.abs(ball.z-gates.position.z)<1.69){progress++;sound('start');if(progress>=goalMax)finish();else gate()}
 }else{
 let ax=ball.vx;ball.vx-=spin*ball.vz*dt;ball.vz+=spin*Math.abs(ax)*dt;spin*=1-dt*1.03;
 ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;let drag=ball.h>.03?.15:.78;ball.vx*=1-dt*drag;ball.vz*=1-dt*drag;ball.vy-=dt*9.81;ball.h+=ball.vy*dt;
 if(ball.h<0){ball.h=0;ball.vy*=-.4}
 if(offField())return;
 }
  if(mode==='shooting'&&owner<0&&hold>2.5&&hyp(ball.vx,ball.vz)<9){drill();return}
 for(let p of players){
 if(owner>=0&&owner%5===0)continue;
 if(!p.root.visible||p.i===last&&lock>0||owner<0&&p.numb>0||owner>=0&&(opp(p.i)===opp(owner)||hold<(owner<5?skillOf(diff,[1.6,1.05,.45]):.5)))continue;
 if(owner>=0&&restart>0)continue;
 let keeper=p.i%5===0;
 if(owner<0&&p.i===active&&queued?.name==='shoot'&&dist(p,ball)<1.24&&ball.h>.52&&ball.h<2.07){
 let type=ball.h>1.31?(Math.sin(p.angle)<-.34?'bicycle':'header'):ball.h<.82?'half':'volley';queued=null;owner=p.i;kick('shot',.46,type);message(({header:'HEADER',bicycle:'BICYCLE KICK',volley:'VOLLEY',half:'HALF VOLLEY'})[type],.85);return}
 if(guard>0&&opp(p.i)!==opp(last))continue;
 if(keeper){if(keeperTouch(p,diff))return;continue}
 if(p.wall>0&&owner<0&&opp(last)!==opp(p.i)&&dist(p,ball)<.46&&ball.h<2.05){p.wall=0;deflect(p);return}
 if(aerial(p,diff))return;
 if(ball.h>.56)continue;
 if(owner<0&&opp(p.i)&&!opp(last)&&!lastPass&&dist(p,ball)<.8&&hyp(ball.vx,ball.vz)>12&&Math.random()>(shotKind==='bolt'?.1:skillOf(diff,[.15,.4,.85]))){p.numb=.3;continue} // not every shot can be blocked
 let reach=p.slide?1.6:p.i<5?.86:shield?mix(.4,.8,sat((shieldFor-.8)/1.8)):.64+diff*.08;
 if(dist(p,ball)<reach){
 if(owner>=0&&!p.slide&&!duel(p,diff,shield))continue;
 if(p.slide&&owner>=0&&fromBehind(p,players[owner])&&Math.random()<.55){foul(p.i);return}
 take(p.i);break}
 }
}

function record(){
 historyFrames.push({b:[ball.x,ball.z,ball.h],p:players.map(p=>[p.x,p.z,p.angle,p.phase,p.speed,p.kick,p.dive,p.side,p.slide,p.gait,p.bank,p.move,p.brake,p.trick,p.carry?1:0,p.keeperH,p.push]),actions:players.map(p=>p.anim?{...p.anim}:null)});
 if(historyFrames.length>45)historyFrames.shift()
}
function goal(){
 goalTeam=ball.x>0?0:1;score[goalTeam]++;scorer=last<0?4:last;summary.goals[scorer]++;release();sound('goal');netTime=1;ball.x=goalTeam?-HL-1.15:HL+1.15;
 if(trainingMode){progress++;if(progress===goalMax)finish();else drill();return}
 if(!goalTeam){if(last===4)profile.goals++;if(assist===4&&last!==4)profile.assists++;if(assist>=0&&assist<5&&assist!==last)summary.assists[assist]++;save()}
 joyDone=false;joyPick=~~(Math.random()*5);
 record();replay=historyFrames.slice();timer=0;state='goal';$('hud').classList.add('clean');$('goal').hidden=false;$('goal').textContent=goalTeam?opponent.toUpperCase()+' SCORE':GOALNAME[shotKind]||'GOAL!';if(!goalTeam)bolt.charge=Math.min(1,bolt.charge+.15);$('skip').hidden=false;$('pause').hidden=true;
}
function restartGame(){release();$('angle').hidden=true;restartSide(goalTeam?0:1);hidePlay();state='play'}
$('skip').onclick=restartGame;
function celebration(dt){
 timer+=dt;
 if(timer<.83)return;$('angle').hidden=timer>3.43;
 if(timer<3.43&&replay.length>2){
 $('goal').hidden=true;$('caption').textContent='SLOW MOTION   /   REPLAY';
 let n=(timer-.83)/2.6*(replay.length-1),a=replay[Math.floor(n)],b=replay[Math.ceil(n)],t=n%1,inter=(x,y)=>x+(y-x)*t;
 [ball.x,ball.z,ball.h]=a.b.map((v,i)=>inter(v,b.b[i]));
 players.forEach((p,i)=>{[p.x,p.z,p.angle,p.phase,p.speed,p.kick,p.dive,p.side,p.slide,p.gait,p.bank,p.move,p.brake,p.trick,p.carry,p.keeperH,p.push]=a.p[i].map((v,j)=>inter(v,b.p[i][j]));let x=a.actions[i],y=b.actions[i];p.anim=x&&y&&x.name===y.name?{...x,time:inter(x.time,y.time)}:t<.5?x:y})
 }else if(timer<(adamGoal()?6.4:5.05)){$('goal').hidden=true;$('caption').textContent=goalTeam?opponent.toUpperCase():scorer<5?mateNum(scorer)+'   /   '+mateName(scorer).toUpperCase()+(summary.goals[scorer]===3?'   ·   HAT-TRICK!':summary.goals[scorer]>1?'   ·   '+summary.goals[scorer]+' GOALS':''):us().toUpperCase();let p=players[scorer];p.angle=0;p.speed=p.gait=p.kick=0;p.anim=null;p.cheer=true;
 for(let q of players){if(q===p||!q.root.visible)continue;q.speed=q.gait=0;q.anim=null;q.dive=q.slide=0;
 if(opp(q.i)!==opp(scorer)){let a=cue(q,'frustrated',1.85);a.time=timer-3.43;let far=dist(q,p)||1;if(far<5.5){q.x=clamp(p.x+(q.x-p.x)/far*5.5,-HL+1.5,HL-1.5);q.z=clamp(p.z+(q.z-p.z)/far*5.5,-HW+1,HW-1)}}
 else if(q.i%5&&joyKind(p)>1){let place=q.i%2?1:-1;q.cheer=true;q.angle=0;q.x=mix(q.x,p.x+place*(1.5+q.i*.12),dt*4);q.z=mix(q.z,p.z-1.5,dt*4)}
 else if(q.i%5&&dist(q,p)<3.6){let a=cue(q,'hug',1.62);a.time=timer-3.43;q.angle=Math.atan2(p.x-q.x,p.z-q.z);let place=q.i%2?1:-1;q.x=mix(q.x,p.x+place*.43,dt*5);q.z=mix(q.z,p.z-.12,dt*5)}
 }}
 else restartGame()
}
function beginPens(){shootout=true;pens=[0,0];penTurn=0;release();hidePlay();nextPen()}
function nextPen(){
 reset();state='pen';penClock=0;penReady=true;penDone=false;
 let us=penTurn%2===0;players.forEach(p=>p.root.visible=p.i===(us?4:9)||p.i===(us?5:0));let p=players[us?4:9],k=players[us?5:0];p.x=HL-10.75;p.z=.42;p.angle=pi/2;k.x=HL-.35;k.angle=-pi/2;ball.x=HL-8.6;ball.z=0;
 $('hud').classList.add('clean');$('pen').hidden=false;$('aimTitle').textContent=us?'Swipe up to shoot or tap a target':'Swipe to dive or tap a side';$('caption').textContent='Round '+(1+Math.floor(penTurn/2))+'   ·   '+pens.join(' – ');$('goal').hidden=true;
}
let swipe=null,penZ=0,penHeight=0,penSpeed=0,penLag=0,penMiss=false;
function strikePenalty(z,height,power){
 if(!penReady)return;penReady=false;let us=penTurn%2===0;
 let slip=us?.1+power**2*.34+Math.max(0,Math.abs(z)-2.1)*.3:0,wild=()=>(Math.random()+Math.random()-1)*slip*1.5; // harder and closer to the corner is riskier
 penZ=us?z+wild():(Math.random()-.5)*5.94;penHeight=us?Math.max(.12,height+wild()*.8):.22+Math.random()*1.76;
 penSpeed=us?14+power*14:17+Math.random()*6;
 penDive=us?(Math.random()<.22?0:Math.random()>.5?1:-1):Math.sign(z);
 penLag=us?.1+Math.random()*.16:Math.max(.04,.12-Math.abs(z)*.019);
 penMiss=Math.abs(penZ)>3.16||penHeight>2.28;
 let flight=8.35/penSpeed,reach=penDive*clamp((flight-penLag)*6.5,0,2.68);
 penScored=!penMiss&&hyp((penZ-reach)/1.02,(penHeight-(penDive?.98:.87))/1.08)>1;
 penClock=0;$('pen').hidden=true;penRun=.89;penFoot=penZ<0?-1:1;penPlant=HL-8.6-.455
}
$all('#pen button').forEach((b,i)=>b.onclick=()=>strikePenalty((i-1)*2.42,.92,.49));
$('hud').addEventListener('pointerdown',e=>{
 if(state==='pen'&&penReady&&!e.target.closest('button')){swipe={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId};$('hud').setPointerCapture(e.pointerId)}
});
$('hud').addEventListener('pointerup',e=>{
 if(!swipe||swipe.id!==e.pointerId||state!=='pen')return;
 let dx=e.clientX-swipe.x,dy=swipe.y-e.clientY,time=performance.now()-swipe.t;swipe=null;
 if(dy<18&&Math.abs(dx)<18)return;
 strikePenalty(clamp(dx/innerHeight*11,-3.6,3.6),clamp(dy/innerHeight*4.2,.19,2.6),clamp(hyp(dx,dy)/(time+1)*.72,.1,1))
});
function penalties(dt){
 if(penReady)return;
 let shooter=players[penTurn%2===0?4:9];
 if(penRun>0){
 penRun=Math.max(0,penRun-dt);let u=1-penRun/.89;
 let from={x:shooter.x,z:shooter.z};shooter.x=mix(HL-10.75,penPlant,smooth(u));shooter.z=mix(.42,.13*penFoot,smooth(u));
 let moved=dist(shooter,from);shooter.speed=moved/(dt||1);shooter.gait=mix(shooter.gait,shooter.speed,1-Math.exp(-dt*18));advance(shooter,moved,shooter.gait);
 if(penRun<=.31){if(!shooter.anim){let m=cue(shooter,'penalty',.74,penFoot);m.hit=.31}shooter.anim.time=.31-penRun}
 if(penRun===0)sound('kick');return
 }
 tickMotion(shooter,dt);penClock+=dt;
 let us=penTurn%2===0,p=players[us?4:9],k=players[us?5:0],u=Math.min(1,penClock*penSpeed/8.35);
 p.kick=Math.max(0,p.kick-dt);k.dive=penDive&&penClock>penLag?clamp(DIVE+penLag-penClock,0,DIVE):0;k.keeperH=penHeight;k.side=-penDive;k.z=penDive*clamp((penClock-penLag)*4.42,0,1.93);
 ball.x=HL-8.6+u*8.35+(penScored||penMiss?clamp((penClock-8.35/penSpeed)*12,0,1.24):0);
 ball.z=penZ*u;ball.h=penHeight*u+u*(1-u)*1.12;
 if(u===1&&!penDone){penDone=true;$('goal').hidden=false;$('goal').textContent=penMiss?'WIDE!':penScored?'GOAL!':'SAVED!';if(penScored){pens[us?0:1]++;netTime=.98;sound('goal')}else sound('kick')}
 if(penClock>1.81){penTurn++;if(penTurn>=6&&penTurn%2===0&&pens[0]!==pens[1])finish(pens[0]>pens[1]);else nextPen()}
}
function hud(){
 let cpu=!attacking;
 for(let id of ['shoot','pass','skill'])$(id).hidden=trainingMode&&!(mode==='shooting'&&id==='shoot'||mode==='passing'&&id==='pass');
 let mate=mateHas();if(soloOn()){if(cpu)$('pass').hidden=true;let g=summary.goals[4],a=summary.assists[4],t=mateName(4)+'  '+ratingOf(4).toFixed(1)+(g?'  ·  '+g+(g>1?' goals':' goal'):'')+(a?'  ·  '+a+(a>1?' assists':' assist'):'');if($('mine').textContent!==t)$('mine').textContent=t}$('mine').hidden=!soloOn()||entry>0;
 {let e=players[active];$('run').style.setProperty('--e',tiring()?e.energy.toFixed(2):0);$('run').classList.toggle('tired',!!e.winded)}
 $('numbers').textContent=(shootout?pens:score).join('  –  ');let s=Math.ceil(left);$('clock').textContent=shootout?'PEN':trainingMode?progress+'/'+goalMax+' · '+s:Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 let inHand=owner===0&&players[0].carry;let corner=setUp?.type==='Corner'&&!cpu;let zap=boltReady()&&!cpu&&!mate&&!inHand&&!setUp&&owner===4,want=holdBtn?.name==='shoot'&&holdBtn.attack&&!cpu&&!mate&&!inHand&&!setUp&&SHOTNAME[flick(holdBtn.up,holdBtn.side)];$('shoot').style.setProperty('--b',trainingMode||shootout?0:bolt.charge.toFixed(2));$('shoot').classList.toggle('zap',zap);$('shoot').textContent=cpu?'TACKLE':corner?'CROSS':inHand&&!mate?'KICK':want||(zap?'⚡ SHOOT':'SHOOT');$('pass').textContent=cpu?'SWITCH':corner?'SHORT':mate?'CALL':inHand?'THROW':'PASS';$('run').textContent=cpu?'PRESS':'SPRINT';$('skill').textContent=cpu?'SLIDE':holdBtn?.name==='skill'&&!holdBtn.spent?'SHIELD':'SKILL';
 let h=holdBtn;
 if(h&&h.attack&&h.name!=='skill'&&!mate){let amount=(performance.now()-h.at)/780;$('meter').hidden=false;let bar=$('meter').firstChild;bar.style.width=clamp(amount*100,3,100)+'%';bar.style.background=amount>.86?'#ffcb3e':'#baff37';if(h.name==='pass'&&amount>.4)$('pass').textContent=owner===0?'LONG':'THRU'}
 let p=players[active],v=V(p.x,2.04,p.z).project(cam);
 $('marker').style.left=clamp((v.x+1)*50,2,98)+'%';$('marker').style.top=clamp((1-v.y)*50,5,98)+'%';
 let c=$('radar').getContext('2d');c.clearRect(0,0,340,184);c.strokeStyle='#ffffffaa';c.beginPath();c.moveTo(170,0);c.lineTo(170,184);c.stroke();c.beginPath();c.arc(170,92,29,0,pi*2);c.stroke();
 for(let o of [...players,ball]){if(o!==ball&&!o.root.visible)continue;c.fillStyle=o===ball?'white':o.i===active?'#bdff37':radarColor(o.i<5?kitNow().shirt:rivalShirt);c.beginPath();c.arc(170+o.x*5.8,92+o.z*5.7,o===ball?4:7,0,pi*2);c.fill()}
}
function camera(dt){
 if(state==='menu'){
 players[4].root.getObjectByName('captain').visible=true;
 players[4].rig.rotation.y=proOpen()?(faceCam=-.12)+(players[4].turn||0):pi+.34;players[4].root.position.set(-.6,0,0);cam.fov=36;cam.position.set(-1.6+Math.sin(elapsed*.22)*.12,1.36,3.45);cam.lookAt(-1.38,.91,-.17)
 }else if(entry>0){cam.fov=48;cam.position.set(1.2,1.3,1.2-EZ);cam.lookAt(0,1.05,-8-EZ)}else if(state==='trophy'){cam.fov=42;cam.position.set(-.4,1.63,4.35);cam.lookAt(-.65,1.41,0)}
 else if(shootout){cam.fov=46;cam.position.set(6.25+EX,3.85,-1.45);cam.lookAt(HL-2,.12,0)}
 else if(state==='goal'&&timer>3.43){let p=players[scorer];cam.fov=36;
 let best=-1,chosen;
 for(let theta of [.28,-.4,.8,-.94,0,1.2,-1.2]){
 let x=p.x+Math.sin(theta)*3.7,z=p.z+Math.cos(theta)*3.7;
 if(Math.abs(x)>HL+1.9||Math.abs(z)>HW+2.2)continue;
 let margin=5;for(let q of players)if(q!==p&&q.root.visible){
 let f=clamp(((q.x-p.x)*(x-p.x)+(q.z-p.z)*(z-p.z))/13.69,0,1);
 margin=Math.min(margin,hyp(p.x+(x-p.x)*f-q.x,p.z+(z-p.z)*f))}
 if(margin>best){best=margin;chosen=[x,z,theta]}
 }
 let [cx,cz,theta]=chosen||[p.x,p.z+3,0];cam.position.set(cx,best<.62?2.8:1.42,cz);faceCam=theta;p.rig.rotation.y=theta+(p.turn||0);cam.lookAt(p.x,1.03,p.z)}
 else if(state==='goal'&&timer>.83){let s=goalTeam?-1:1;cam.fov=48;let k=(timer-.83)/2.6,hero=players[scorer],near=ball.z>0?1:-1,look;
 // TV cut: low beside the shooter, then behind the net as the ball arrives
 if(angleChoice===0&&k<.52){cam.fov=38;let x=clamp(hero.x-s*1.4,-HL+2,HL-2),z=clamp(hero.z+6.6,-HW-1.4,HW+1.6);cam.position.set(x,1.55,z);look=V(mix(hero.x,ball.x,.42)+s*.6,1,mix(hero.z,ball.z,.42))}
 else if(angleChoice===2){cam.fov=46;cam.position.set(clamp(ball.x-5.2*s,-HL+2,HL-2),2.1,clamp(ball.z*1.1+1.7*near,-HW,HW));look=V(s*(HL-.5),1,ball.z*.6)}
 else{cam.fov=56;cam.position.set(s*(HL+1.2),2.08,near*-2.75);look=V(ball.x-s*.8,.7+ball.h*.5,ball.z*.9)}
 cam.lookAt(look)}
 else if(!setCamera(dt)){
 let zoom=clamp(1.52/cam.aspect,.93,1.31);
 let follow=players[active],ahead=owner<0?clamp(ball.vx*.13,-3,3):clamp(players[owner].vx*.28,-2,2);
 if(soloOn())zoom*=1.1;let [kb,kf]=soloOn()?[.52,.35]:[.76,.10];
 target.lerp(V(clamp(ball.x*kb+follow.x*kf+ahead,-HL+4.6,HL-4.6),0,clamp(ball.z*(kb+.02)+follow.z*(kf+.01),-HW+2.8,HW-2.8)),1-Math.exp(-dt*6.3));
 cam.fov=44+Math.min(3,Math.abs(ball.x)*.12);cam.position.set(target.x,12.6*zoom,target.z+16.3*zoom);cam.lookAt(target.x,0,target.z-.06)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
$('angle').onclick=()=>{angleChoice=(angleChoice+1)%3;timer=.84;$('angle').textContent=['TV cut','Behind goal','Chase'][angleChoice]};
venue();reset();worn=look();signs();whoButtons();let before=performance.now();
function frame(ms){
 let dt=Math.min(.08,(ms-before)/1000);before=ms;
 if(!$('intro').hidden&&$('film').currentTime>.8){requestAnimationFrame(frame);return}
 if(state!=='pause'&&state!=='end')elapsed+=dt;
 if(stickId===null)dir={x:Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft)),z:Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp))};
 if(innerHeight>innerWidth)pause();if(crowdGain)crowdGain.gain.value=mute||document.hidden||['menu','end','pause'].includes(state)?0:state==='goal'?(adamGoal()?1.15:.88):.31;
 if(entry>0&&state==='play'){entry=Math.max(0,entry-dt);$('formation').hidden=entry===0}
 if(state==='goal')celebration(dt);
 else if(state==='pen')penalties(dt);
 else if(state==='play'){contactFrame=false;for(let t=pending&&shotKind==='bolt'?dt*.45:dt;t>0;t-=.012)step(Math.min(.012,t));if(state==='play'&&elapsed-lastSample>.033){record();lastSample=elapsed}}
 if((noticeTime-=dt)<=0)$('notice').textContent='';
 netTime=Math.max(0,netTime-dt);stadium(elapsed);environment(dt);tickAdam(dt);tickBall(dt);
 for(let p of players)if(p.root.visible){pose(p,elapsed,dt);if(entry>0){let side=opp(p.i)?1:-1;p.root.position.set(side*(1.1+p.i%5*.87),0,-13-EZ+3.2*(3.2-entry));p.rig.rotation.y=0;advance(p,WALK*dt,WALK);p.speed=WALK}}
 football.position.set(ball.x,.14+ball.h,ball.z);ballShadow.position.set(ball.x,.01,ball.z);drawHeld(dt);
 if(state==='play'){football.rotation.x+=dt*(owner>=0?players[owner].vz:ball.vz)*4;football.rotation.z-=dt*(owner>=0?players[owner].vx:ball.vx)*4}
 camera(dt);if(state!=='menu')hud();aiDebug();renderer.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
async function offline(){
 try{
 if(!navigator.serviceWorker)throw Error();
 await navigator.serviceWorker.register('./sw.js');
 const reg=await navigator.serviceWorker.ready,ch=new MessageChannel();
 ch.port1.onmessage=e=>{$('cache').textContent=e.data?'●  Ready offline':'Offline setup incomplete — reconnect and reload'};
 reg.active.postMessage('verify',[ch.port2])
 }catch{$('cache').textContent='Playing online • progress saves in this browser'}
}
offline();



