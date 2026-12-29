'use strict';
(function(){
  let run=null,panel='',activeSound=false,t=0,last=0,ready=false,ended=false;
  const get=(k,d)=>{try{return localStorage.getItem('ssbus-'+k)??d}catch{return d}};
  const set=(k,v)=>{try{localStorage.setItem('ssbus-'+k,v)}catch{}};
  const forms={tower:['Длинношей','Голова протиснулась в дверь. Ноги всё ещё стоят на мостовой.'],
    mantle:['Глазастая мантия','Под мантией открылись десятки глаз. Теперь они смотрят из зеркала.'],
    inverted:['Перевёртыш','Из-под перевёрнутого подбородка донёсся знакомый голос. Он попросил остановить автобус.'],
    tentacles:['Щупальцеголовый','Первое щупальце обвилось вокруг поручня. Второе нашло твою руку.'],
    vampire:['Вампир','В зеркале у двери никого. На шее смыкаются клыки.']};
  const label=f=>forms[f.effect]?.[0]||names[f.variant];
  const names=['Оборотень','Инфернал','Боггарт','Карга'];
  const pad=x=>String(x).padStart(2,'0');
  let sound=get('audio','yes')==='yes',best=Number(get('best-'+BusRun.capacity,'0'))||0;
  const say=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
  const show=(id,v)=>{if($(id).hidden===!!v)$(id).hidden=!v};
  const attr=(id,s)=>$(id).setAttribute('aria-label',s);
  const on=(id,fn)=>$(id).addEventListener('click',fn);
  const overlay=id=>{
    panel=id;
    for(const n of ['rest','guide','ask','results','log'])show(n,n===panel);
    show('veil',!!id);$('menu').inert=$('board').inert=!!id;
    show('pause',run&&!panel&&!ended&&run.mode!=='breach');
    if(id)$(id).scrollTop=0;
    document.activeElement?.blur?.()
  };
  function soundUI(){
    icon($('sound').firstElementChild,sound?'speaker':'mute');
    attr('sound',sound?'Выключить звук':'Включить звук')
  }
  function toggle(){
    sound=!sound;activeSound=sound;FX.enable(sound);set('audio',sound?'yes':'no');soundUI()
  }
  function hint(){
    const f=document.fullscreenElement||document.webkitFullscreenElement;
    icon($('full').firstElementChild,f?'less':'full');attr('full',f?'Выйти из полного экрана':'На весь экран')
  }
  async function full(){
    try{
      const e=document.documentElement;
      if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else await (e.requestFullscreen||e.webkitRequestFullscreen).call(e);
    }catch{show('full',false)}
  }
  function menu(){
    run=null;ended=false;overlay('');FX.pause(false);show('menu',true);show('board',false);
    $('stage').dataset.view='menu';
    show('record',best>0);say('record','Лучший рейс  ·  '+best+' из '+BusRun.capacity);
  }
  function begin(){
    if(!ready)return;
    FX.pause(false);activeSound=sound;FX.enable(activeSound);
    run=new BusRun((name,variant)=>FX.play(name,variant));ended=false;last=performance.now();overlay('');
    show('menu',false);show('board',true);hud();
  }
  function pause(){
    if(!run||ended||panel||run.mode==='breach')return;
    FX.pause(true);say('pauseStop',pad(run.i+1)+' / 18   •   '+run.stop.name);
    say('pauseLine','В салоне  '+run.count+'  из  '+run.total);overlay('rest');
  }
  function resume(){overlay('');FX.pause(false);last=performance.now()}
  function backGuide(){overlay(run?'rest':'')}
  function applyLever(){
    if(panel||!run||ended)return;
    if(run.close()){hud();$('close').blur()}
  }
  function hud(){
    const r=run,stage=$('stage'),mode=r.mode;
    if(stage.dataset.view!==mode)stage.dataset.view=mode;
    if(mode==='lost'||mode==='won'){if(!ended)end();return}
    const drive=mode==='drive';
    show('board',mode!=='breach');show('pause',mode!=='breach'&&!panel);if(mode==='breach')return;
    show('transit',drive);
    if(drive){
      const lost=r.lost, next=r.stops[r.i+1];
      say('summary','В автобусе  +'+r.boarders+'   /   За дверью  '+lost);
      say('towards',next?next.name:'Министерство магии');
      say('nextStop',next?'Следующая остановка  ·  '+pad(r.i+2)+' / 18':'Конечная');return;
    }
    const waiting=r.active,closed=isFinite(r.shutAt);
    if($('close').disabled===waiting)$('close').disabled=!waiting;
    Lever(r.closure);
    say('counter','Остановка  '+pad(r.i+1)+' / 18');say('name',r.stop.name);
    say('score',pad(r.count));
    const boarded=r.last&&r.time-r.last.at<1.34;
    show('boarding',boarded);
    if(boarded)say('boarding','+1  '+r.last.person.name);
    const f=r.stop.foe;
    const q=r.target;
    // The badge appears at the same distance for genuine and copied faces.
    const recognised=q&&r.time>q.enter+(q.at-q.enter)*.41&&
      (q!==f||r.time<f.start+.21);
    show('identity',recognised&&!closed);
    if(recognised){
      say('who',q.person.name);
      say('work',q.person.job);
    }
    const quiet=!f&&r.time>r.stop.arrival+2.35;
    show('instruction',!closed&&(r.i===0||quiet));
    say('instruction',quiet?'Закрой дверь, чтобы ехать дальше':
      r.time<2.8?'Дождись посадки. Следи за улицей':'Закрыть дверь · рычаг или пробел');
    say('doorLabel',closed?(r.closure>=.999?'Закрыто':'Закрываю'):'Дверь');
  }
  function end(){
    ended=true;show('board',false);Scene.draw(run,t);
    const r=run,lost=r.mode==='lost',f=r.stop.foe,bestRun=!lost&&r.count>best;
    if(bestRun){best=r.count;set('best-'+BusRun.capacity,String(best))}
    say('report',lost?'Остановка '+pad(r.i+1)+' / 18  ·  '+r.stop.name:'Конечная  ·  18 / 18');
    say('ending',lost?'Тварь в салоне':r.count?'Министерство магии':'Пустой автобус');
    let desc;
    if(lost)desc=forms[f.effect]?.[1]||['Оборотень ворвался в салон одним прыжком.','Инфернал ухватился за поручень. По ступенькам потекла чёрная вода.','Одно лицо в зеркале, второе перед тобой. Боггарт уже внутри.','Оборотное зелье перестало действовать. Карга успела заскочить в салон.'][f.variant];
    else desc=!r.count?'Автобус вернулся пустым. Все остались в темноте.':r.count===r.total?'На рассвете все сотрудники прошли через турникеты. Никто не остался в темноте.':'До Министерства доехали все, кто успел сесть в автобус.';
    say('reason',desc);
    say('resultCount','Спасено '+(lost?0:r.count)+' из '+r.total);
    let extra=lost?'Успели сесть — '+r.count+'. До Министерства никто не добрался.':'Остались на остановках — '+(r.total-r.count)+(bestRun?'  ·  Новый рекорд':'');
    if(lost&&f.mask)extra='Двойник — '+f.person.name+'. В салоне — '+r.count+'.';
    if(lost&&isFinite(r.shutAt))extra+=' Створки не успели сомкнуться.';
    say('details',extra);overlay('results');
  }
  function log(){
    const rows=$('rows');rows.replaceChildren();
    function line(parent,tag,s,cls){
      const el=document.createElement(tag);el.textContent=s;el.className=cls||'';parent.append(el);return el;
    }
    line(rows,'p','В рейсе 34 персонажа Safe Space и 9 попутчиков. У попутчиков вместо имени стоит инициал.','fake');
    for(let i=0;i<=run.i;i++){
      const s=run.stops[i],sec=line(rows,'section','');
      line(sec,'h3',pad(i+1)+'  ·  '+s.name);
      if(!s.queue.length)line(sec,'p','Людей на остановке не было.','fake');
      for(const q of s.queue)line(sec,'p',q.person.name+' — '+(q.got?(run.mode==='won'?(q.person.sex==='f'?'спасена':'спасён'):(q.person.sex==='f'?'села':'сел')):'за дверью'),q.got?'':'miss');
      if(s.foe&&i===run.i&&run.mode==='lost')line(sec,'p',s.foe.mask?label(s.foe)+' в салоне. Облик — '+s.foe.person.name:label(s.foe)+' в салоне','miss');
      else if(s.impact)line(sec,'p',s.foe.mask?''+label(s.foe)+' за стеклом. Облик — '+s.foe.person.name:'Дверь выдержала удар. '+label(s.foe),'fake');
    }
    overlay('log');rows.scrollTop=0;
  }
  on('start',begin);on('retry',begin);on('pause',pause);on('resume',resume);on('cancel',resume);
  on('abort',()=>overlay('ask'));on('quit',menu);on('home',menu);
  on('showLog',log);on('back',()=>overlay('results'));
  on('help',()=>overlay('guide'));on('pauseHelp',()=>overlay('guide'));on('understood',backGuide);
  on('sound',toggle);on('full',full);
  $('close').addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){e.preventDefault();applyLever()}});
  on('close',e=>{if(!e.detail)applyLever()});
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(e.code==='Space'&&run&&!ended&&!panel&&(document.activeElement?.tagName!=='BUTTON'||document.activeElement===$('close')||!document.activeElement.matches?.(':focus-visible'))){e.preventDefault();applyLever();return}
    if(e.code==='KeyM')toggle();
    if(e.code==='KeyF'&&!$('full').hidden)full();
    if(e.code==='Escape'||e.code==='KeyP'){
      if(panel==='guide')backGuide();
      else if(panel==='rest'||panel==='ask')resume();
      else if(panel==='log')overlay('results');
      else pause();
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();FX.pause(true)}
    else {last=performance.now();FX.pause(['rest','ask'].includes(panel)||!!(panel==='guide'&&run))}
  });
  document.addEventListener('fullscreenchange',hint);document.addEventListener('webkitfullscreenchange',hint);
  show('full',document.fullscreenEnabled||document.webkitFullscreenEnabled);
  soundUI();menu();
  function frame(now){
    const dt=Math.max(0,Math.min(.097,(now-last)/1000));
    last=now;
    if(!document.hidden&&!panel){t+=dt;
      if(run&&!ended){run.tick(dt);if(run.struck)run.stop.impact=true;hud()}
      Scene.draw(run,t);
    }
    requestAnimationFrame(frame)
  }
  const images=Array.from(document.querySelectorAll('#assets img'));
  const load=img=>img.complete?(img.naturalWidth?Promise.resolve():Promise.reject()):new Promise((res,rej)=>{img.onload=res;img.onerror=rej});
  const all=images.map(load);
  Promise.all([all[0],all.at(-1)]).then(()=>{Scene.draw(null,0);requestAnimationFrame(frame)}).catch(()=>{});
  Promise.all(all).then(()=>{ready=true;$('start').disabled=false;say('startLabel','Начать рейс')}).catch(()=>say('startLabel','Ошибка загрузки'));
})();
