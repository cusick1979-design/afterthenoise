(function(){
var tracks=window.ATN_RADIO_TRACKS||[];if(!tracks.length)return;
var root=document.getElementById('atn-radio');if(!root)return;
var audio=new Audio();audio.preload='metadata';
var idx=0,shuffle=false,repeat=0,loaded=-1,blobUrl=null,miniDismissed=false;
root.innerHTML='<h3>ATN RADIO</h3><p class="radio-now" aria-live="polite"></p>'+
'<div class="radio-controls"><button type="button" data-a="prev" aria-label="Previous track">⏮</button>'+
'<button type="button" data-a="play" aria-label="Play or pause">▶</button>'+
'<button type="button" data-a="next" aria-label="Next track">⏭</button>'+
'<button type="button" data-a="shuffle" aria-label="Shuffle" aria-pressed="false">🔀</button>'+
'<button type="button" data-a="repeat" aria-label="Repeat" aria-pressed="false">🔁</button></div>'+
'<div class="radio-progress"><span class="radio-cur">0:00</span><input type="range" min="0" max="100" value="0" step="0.1" aria-label="Seek"><span class="radio-dur">0:00</span></div>'+
'<ol class="radio-list"></ol><p class="radio-status small" aria-live="polite"></p>';
var now=root.querySelector('.radio-now'),list=root.querySelector('.radio-list'),status=root.querySelector('.radio-status'),
playBtn=root.querySelector('[data-a=play]'),seek=root.querySelector('input[type=range]'),
cur=root.querySelector('.radio-cur'),dur=root.querySelector('.radio-dur');
tracks.forEach(function(t,i){var li=document.createElement('li');var b=document.createElement('button');b.type='button';b.textContent=t.title+(t.artist?' — '+t.artist:'');b.addEventListener('click',function(){playTrack(i)});li.appendChild(b);list.appendChild(li)});
var mini=document.createElement('div');mini.className='radio-mini';mini.hidden=true;
mini.innerHTML='<button type="button" class="mini-play" aria-label="Play or pause">▶</button><span class="mini-title"></span><button type="button" class="mini-next" aria-label="Next track">⏭</button><button type="button" class="mini-close" aria-label="Dismiss mini player">✕</button>';
document.body.appendChild(mini);
function fmt(s){if(!isFinite(s))return'0:00';s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function render(){now.textContent=tracks[idx].title+(tracks[idx].artist?' — '+tracks[idx].artist:'');
[].forEach.call(list.children,function(li,i){li.classList.toggle('active',i===idx)});
playBtn.textContent=audio.paused?'▶':'⏸';mini.querySelector('.mini-play').textContent=audio.paused?'▶':'⏸';
mini.querySelector('.mini-title').textContent=tracks[idx].title;
root.querySelector('[data-a=shuffle]').setAttribute('aria-pressed',shuffle);
var rb=root.querySelector('[data-a=repeat]');rb.setAttribute('aria-pressed',repeat>0);rb.textContent=repeat===2?'🔂':'🔁';}
async function load(i){if(loaded===i)return;var t=tracks[i];status.textContent='Loading '+t.title+'…';
if(t.src){audio.src=t.src}
else if(t.parts){var txt='';for(var p of t.parts){var r=await fetch(p);if(!r.ok)throw new Error(p);txt+=await r.text()}
var bin=atob(txt.trim());var bytes=new Uint8Array(bin.length);for(var j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);
if(blobUrl)URL.revokeObjectURL(blobUrl);blobUrl=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));audio.src=blobUrl}
loaded=i;status.textContent=''}
async function playTrack(i){idx=(i+tracks.length)%tracks.length;render();
try{await load(idx);await audio.play();miniDismissed=false;mini.hidden=false}catch(e){status.textContent='Could not load this track. Check your connection and tap play again.'}render()}
function next(auto){if(auto&&repeat===2){audio.currentTime=0;audio.play();return}
if(auto&&repeat===0&&idx===tracks.length-1&&!shuffle){render();return}
var n=shuffle&&tracks.length>1?idx:idx+1;while(shuffle&&tracks.length>1&&n===idx)n=Math.floor(Math.random()*tracks.length);
playTrack(n)}
root.addEventListener('click',function(e){var a=e.target.dataset&&e.target.dataset.a;if(!a)return;
if(a==='play'){if(loaded!==idx)playTrack(idx);else if(audio.paused){audio.play();miniDismissed=false;mini.hidden=false}else audio.pause()}
if(a==='next')next(false);if(a==='prev')playTrack(idx-1);
if(a==='shuffle'){shuffle=!shuffle;render()}if(a==='repeat'){repeat=(repeat+1)%3;render()}});
mini.querySelector('.mini-play').addEventListener('click',function(){audio.paused?audio.play():audio.pause()});
mini.querySelector('.mini-next').addEventListener('click',function(){next(false)});
mini.querySelector('.mini-close').addEventListener('click',function(){mini.hidden=true;miniDismissed=true});
seek.addEventListener('input',function(){if(audio.duration)audio.currentTime=seek.value/100*audio.duration});
audio.addEventListener('timeupdate',function(){cur.textContent=fmt(audio.currentTime);if(audio.duration)seek.value=audio.currentTime/audio.duration*100});
audio.addEventListener('loadedmetadata',function(){dur.textContent=fmt(audio.duration)});
audio.addEventListener('play',render);audio.addEventListener('pause',render);
audio.addEventListener('ended',function(){next(true)});
audio.addEventListener('error',function(){if(loaded===idx)status.textContent='Playback error on this track.'});
render();
})();
