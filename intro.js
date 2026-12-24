// The cartoon opening starts by itself. iPads do not allow sound before a touch, so there it starts silent and one tap turns the sound on.
const film=$('film'),opening=$('intro');let introUrl='',introEnd=0,introPlay=0,introRoll=0;
const introOn=()=>!opening.hidden;
function closeIntro(){if(!introOn())return;clearTimeout(introEnd);introPlay++;film.pause();opening.classList.remove('title','wait','quiet');opening.hidden=true}
async function rollIntro(){
 if(!introOn()||!introUrl)return;
 const turn=introPlay,roll=++introRoll,live=()=>turn===introPlay&&roll===introRoll&&introOn()&&!document.hidden;
 opening.classList.remove('wait','quiet');film.muted=mute;
 try{await film.play();return}catch{if(!live())return}
 if(!mute){film.muted=true;try{await film.play();if(live()){$('tapIntro').textContent='♫ TAP FOR SOUND';opening.classList.add('quiet')}return}catch{if(!live())return}}
 $('tapIntro').textContent='TAP TO START';opening.classList.add('wait')
}
async function openIntro(){
 clearTimeout(introEnd);const turn=++introPlay;opening.hidden=false;opening.classList.remove('title','wait','quiet');
 try{
  // Played from memory: iPad video needs partial downloads, which a saved offline file cannot answer.
  if(!introUrl){const r=await fetch('intro.mp4');if(!r.ok)throw Error();const b=await r.blob();if(!introUrl){introUrl=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));film.src=introUrl}}
  if(turn!==introPlay)return;film.currentTime=0;rollIntro()
 }catch{if(turn===introPlay)closeIntro()}
}
film.ontimeupdate=()=>opening.classList.toggle('title',film.currentTime>12.9);
film.onended=()=>{opening.classList.remove('quiet');introEnd=setTimeout(closeIntro,1400)};
film.onerror=()=>{if(introUrl)closeIntro()};
opening.onclick=()=>{audio();if(!film.ended&&(film.paused||opening.classList.contains('quiet')))rollIntro()};
$('skipIntro').onclick=e=>{e.stopPropagation();audio();closeIntro()};
document.addEventListener('visibilitychange',()=>{if(!introOn()||film.ended)return;if(document.hidden)film.pause();else rollIntro()});
addEventListener('keydown',e=>{if(!introOn())return;e.stopImmediatePropagation();if(e.repeat)return;if(opening.classList.contains('wait')&&e.code!=='Escape')opening.onclick();else if(['Enter','Space','Escape'].includes(e.code))closeIntro()},true);
if(profile.intro)openIntro();
