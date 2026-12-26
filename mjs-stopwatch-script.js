(()=>{
  'use strict';
  const STORAGE_KEY='mjs_stopwatch_state_v2';
  const POS_KEY='mjs_stopwatch_float_position_v1';
  const segments={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgecd',7:'abc',8:'abcdefg',9:'abfgcd'};
  const polygons={a:'18,5 82,5 70,17 30,17',b:'84,7 94,17 94,88 82,98 82,57 82,25',c:'82,108 94,118 94,189 82,199 82,181 82,120',d:'18,201 30,189 70,189 82,201 70,213 30,213',e:'6,118 18,108 18,181 18,199 6,189',f:'6,17 18,7 18,25 18,98 6,88',g:'18,103 30,93 70,93 82,103 70,115 30,115'};
  const $=id=>document.getElementById(id);
  let elapsed=0,startedAt=0,running=false,frame=null,laps=[],everStarted=false,timerMode=false,remainingMs=0;
  function load(){try{const x=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(!x)return;elapsed=Math.max(0,Number(x.elapsed)||0);startedAt=Number(x.startedAt)||0;running=!!x.running;everStarted=!!x.everStarted;timerMode=!!x.timerMode;remainingMs=Math.max(0,Number(x.remainingMs)||0);laps=Array.isArray(x.laps)?x.laps:[];if(running&&!startedAt){running=false}}catch(e){}}
  function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({elapsed,startedAt,running,everStarted,laps,timerMode,remainingMs}))}catch(e){}}
  function current(){if(timerMode)return Math.max(0,remainingMs-(running?Math.max(0,Date.now()-startedAt):0));return elapsed+(running?Math.max(0,Date.now()-startedAt):0)}
  function format(ms){const cs=Math.floor(ms/10)%100,totalSeconds=Math.floor(ms/1000),seconds=totalSeconds%60,minutes=Math.floor(totalSeconds/60)%100,hours=Math.floor(totalSeconds/3600);return {mm:String((hours*60+minutes)%100).padStart(2,'0'),ss:String(seconds).padStart(2,'0'),cc:String(cs).padStart(2,'0')}}
  function digit(n,cls='sw-digit'){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 218');svg.setAttribute('aria-hidden','true');for(const k of 'abcdefg'){const poly=document.createElementNS('http://www.w3.org/2000/svg','polygon');poly.setAttribute('points',polygons[k]);poly.setAttribute('fill',(segments[n]||'').includes(k)?'#fff':'transparent');svg.appendChild(poly)}const wrap=document.createElement('div');wrap.className=cls;wrap.appendChild(svg);return wrap}
  function renderMain(){
    const host=$('swDigits');if(!host)return;
    if(timerMode){
      if(host.dataset.mode!=='timer'){
        host.dataset.mode='timer';
        host.innerHTML='<input class="sw-time-input" id="swHours" type="number" min="0" max="999" value="00" aria-label="ঘণ্টা"><span class="sw-input-colon">:</span><input class="sw-time-input" id="swMinutes" type="number" min="0" max="59" value="01" aria-label="মিনিট"><span class="sw-input-colon">:</span><input class="sw-time-input" id="swSeconds" type="number" min="0" max="59" value="00" aria-label="সেকেন্ড">';
        const update=()=>{if(running)return;const h=Math.max(0,Math.min(999,parseInt($('swHours').value,10)||0)),m=Math.max(0,Math.min(59,parseInt($('swMinutes').value,10)||0)),sec=Math.max(0,Math.min(59,parseInt($('swSeconds').value,10)||0));remainingMs=((h*3600)+(m*60)+sec)*1000;save()};
        ['swHours','swMinutes','swSeconds'].forEach(id=>$(id).addEventListener('input',update));
      }
      // Update the three fields on the main clock face with the live remaining time.
      const liveMs=current();
      const vals=[Math.floor(liveMs/3600000),Math.floor(liveMs/60000)%60,Math.floor(liveMs/1000)%60];
      ['swHours','swMinutes','swSeconds'].forEach((id,i)=>{const el=$(id);if(el&&(running||document.activeElement!==el))el.value=String(vals[i]).padStart(2,'0')});
    }else{
      if(host.dataset.mode!=='stopwatch'){host.dataset.mode='stopwatch';host.replaceChildren()}
      const t=format(current());host.replaceChildren(digit(+t.mm[0]),digit(+t.mm[1]));const colon=document.createElement('div');colon.className='sw-colon';host.append(colon,digit(+t.ss[0]),digit(+t.ss[1]));const small=document.createElement('div');small.className='sw-hundredths';small.append(digit(+t.cc[0]),digit(+t.cc[1]));host.append(small);
    }
    const btn=$('swStartStop');if(btn){btn.classList.toggle('is-running',running);btn.innerHTML=running?'<i class="fa-solid fa-pause"></i> Stop':'<i class="fa-solid fa-play"></i> Start'}
    const lap=$('swLap');if(lap)lap.disabled=!running||timerMode;
    const mode=$('swModeLabel');if(mode)mode.textContent=timerMode?'Stopwatch Mode-এ ফিরুন':'Timer Mode চালু করুন';
    const reset=$('swReset');if(reset)reset.disabled=running&&elapsed===0;
  }
  function renderFloating(){const t=format(current());const host=$('swFloatTime');if(host)host.textContent=`${t.mm}:${t.ss}.${t.cc}`;const float=$('swFloating');if(float){const onStopwatch=$('view-stopwatch')&&!$('view-stopwatch').classList.contains('hidden');float.classList.toggle('is-visible',everStarted&&!onStopwatch)}}
  function render(){renderMain();renderFloating()}
  function tick(){if(timerMode&&current()<=0){remainingMs=0;running=false;startedAt=0;if(frame)cancelAnimationFrame(frame);frame=null;save();render();try{if('vibrate'in navigator)navigator.vibrate([250,120,250])}catch(e){}return}render();if(running)frame=requestAnimationFrame(tick)}
  function renderLaps(){const host=$('swLapList');if(!host)return;$('swLapCount').textContent=`${laps.length.toLocaleString('bn-BD')}টি Lap`;if(!laps.length){host.innerHTML='<p class="text-sm text-slate-500 text-center py-5">এখনো কোনো Lap নেওয়া হয়নি।</p>';return}host.innerHTML=laps.map((lap,i)=>{const fmt=n=>{const x=format(n);return `${x.mm}:${x.ss}.${x.cc}`};return `<div class="sw-lap-row"><span>Lap ${String(laps.length-i).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[+d])}</span><span>${fmt(lap.split)}</span><span>${fmt(lap.total)}</span></div>`}).join('')}
  window.swToggle=function(){if(running){if(timerMode)remainingMs=current();else elapsed=current();running=false;startedAt=0;if(frame)cancelAnimationFrame(frame);frame=null}else{if(timerMode&&current()<=0)return;startedAt=Date.now();running=true;everStarted=true}save();render();if(running)tick()};
  window.swToggleMode=function(){if(running){alert('মোড পরিবর্তনের আগে Timer/Stopwatch থামান।');return}if(frame)cancelAnimationFrame(frame);frame=null;timerMode=!timerMode;remainingMs=timerMode?60000:0;elapsed=0;everStarted=false;laps=[];save();render();renderLaps()};
  window.swUseStopwatch=function(){if(frame)cancelAnimationFrame(frame);frame=null;running=false;startedAt=0;timerMode=false;remainingMs=0;elapsed=0;everStarted=false;laps=[];save();render();renderLaps()};
  window.swAddLap=function(){if(!running)return;const total=current(),previous=laps.length?laps[0].total:0;laps.unshift({total,split:total-previous});save();renderLaps()};
  window.swReset=function(){if(frame)cancelAnimationFrame(frame);frame=null;elapsed=0;startedAt=0;running=false;everStarted=false;remainingMs=0;timerMode=false;laps=[];save();render();renderLaps()};
  function createFloating(){if($('swFloating'))return;const el=document.createElement('div');el.id='swFloating';el.setAttribute('aria-label','Stopwatch running time');el.innerHTML='<div class="sw-float-screen"><span class="sw-float-time" id="swFloatTime">00:00.00</span></div>';document.body.appendChild(el);try{const pos=JSON.parse(localStorage.getItem(POS_KEY)||'null');if(pos&&Number.isFinite(pos.left)&&Number.isFinite(pos.top)){el.style.left=pos.left+'px';el.style.top=pos.top+'px';el.style.right='auto'}}catch(e){}
    let dragging=false,sx=0,sy=0,sl=0,st=0,moved=false;
    el.addEventListener('pointerdown',e=>{dragging=true;moved=false;const r=el.getBoundingClientRect();sx=e.clientX;sy=e.clientY;sl=r.left;st=r.top;el.setPointerCapture(e.pointerId);e.preventDefault()});
    el.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;const left=Math.max(0,Math.min(innerWidth-el.offsetWidth,sl+dx));const top=Math.max(0,Math.min(innerHeight-el.offsetHeight,st+dy));el.style.left=left+'px';el.style.top=top+'px';el.style.right='auto'});
    const finish=()=>{if(!dragging)return;dragging=false;if(moved){const r=el.getBoundingClientRect();try{localStorage.setItem(POS_KEY,JSON.stringify({left:r.left,top:r.top}))}catch(e){}}};
    el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish);
    window.addEventListener('resize',()=>{if(!el.classList.contains('is-visible'))return;const r=el.getBoundingClientRect();el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,r.left))+'px';el.style.top=Math.max(0,Math.min(innerHeight-el.offsetHeight,r.top))+'px';el.style.right='auto'});
  }
  // Keep the overlay in sync with every in-app navigation without changing navigation behavior.
  function hookNavigation(){const original=window.switchTab;if(typeof original!=='function'||original.__swHooked)return;const wrapped=function(...args){const result=original.apply(this,args);setTimeout(renderFloating,0);return result};wrapped.__swHooked=true;window.switchTab=wrapped}
  load();createFloating();render();renderLaps();hookNavigation();
  if(running)tick();
  // Save a checkpoint periodically; the epoch start time also lets the timer continue across reloads.
  setInterval(()=>{if(running){save();renderFloating()}},250);
  window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save()});
})();
