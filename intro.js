// The cartoon opening. One tap starts it with sound, because iPads do not allow sound before a touch.
const film=$('film'),opening=$('intro');let introUrl='',introEnd=0,introPlay=0;
const introOn=()=>!opening.hidden;
function closeIntro(){if(!introOn())return;clearTimeout(introEnd);introPlay++;film.pause();opening.classList.remove('title','wait');opening.hidden=true}
async function rollIntro(){if(!introOn()||!introUrl)return;opening.classList.remove('wait');film.muted=mute;const turn=introPlay;try{await film.play()}catch{if(turn===introPlay&&introOn()&&!document.hidden)opening.classList.add('wait')}}
async function openIntro(){
 clearTimeout(introEnd);const turn=++introPlay;opening.hidden=false;opening.classList.remove('title','wait');
 try{
  // Played from memory: iPad video needs partial downloads, which a saved offline file cannot answer.
  if(!introUrl){const r=await fetch('intro.mp4');if(!r.ok)throw Error();const b=await r.blob();if(!introUrl){introUrl=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));film.src=introUrl}}
  if(turn!==introPlay)return;film.currentTime=0;rollIntro()
 }catch{if(turn===introPlay)closeIntro()}
}
film.ontimeupdate=()=>opening.classList.toggle('title',film.currentTime>12.9);
film.onended=()=>{introEnd=setTimeout(closeIntro,1400)};
film.onerror=()=>{if(introUrl)closeIntro()};
opening.onclick=()=>{audio();if(film.paused&&!film.ended)rollIntro()};
$('skipIntro').onclick=e=>{e.stopPropagation();audio();closeIntro()};
document.addEventListener('visibilitychange',()=>{if(!introOn()||film.ended)return;if(document.hidden)film.pause();else rollIntro()});
addEventListener('keydown',e=>{if(!introOn())return;e.stopImmediatePropagation();if(e.repeat)return;if(opening.classList.contains('wait')&&e.code!=='Escape')opening.onclick();else if(['Enter','Space','Escape'].includes(e.code))closeIntro()},true);
if(profile.intro)openIntro();
