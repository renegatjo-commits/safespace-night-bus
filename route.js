/* The crew manifest and the clock are independent of frame rate and rendering. */
(function (world) {
'use strict';
const stations = [
 ['Хогсмид',0],['Старый виадук',1],['Кладбище у церкви',2],
 ['Мост у замка',7],['Чёрный ельник',6],['Пирс у маяка',8],
 ['Заброшенное аббатство',10],['У старой мельницы',4],['Трактир «Гончая»',3],
 ['Усадьба Рейвенхолл',9],['Крытый рынок',5],['Пустая ярмарка',11],
 ['Фабричный квартал',13],['Лондонские доки',12],['Гайд-парк',14],
 ['Косой переулок',15],['Тоннель под Темзой',16],['Вестминстер',17]
];
// Safe Space, «Трудоустройство», Министерство магии (включая маски).
const forum = [
 ['Ноа Лангарм','Аврор'],['Джудит Миллиган','Стажёр Отдела тайн','f'],
 ['Симона Фиорелли','Международное бюро','f'],['Эммет Уолш','Аврор и наставник'],
 ['Уиспер Уисп','Стажёр Отдела тайн'],['Виктор Шерборн','Старший аврор'],
 ['Джулия Уайт','Стажёр Аврората','f'],['Энтони Мальсибер','Невыразимец'],
 ['Арнольд Селвин','Международное бюро'],['Лавиния Мальсибер','Международное бюро','f'],
 ['Альдо Забини','Секретарь Визенгамота'],['Далия Шафик','Стажёр Визенгамота','f'],
 ['Эллен Рейн','Объяснения для маглов','f'],
 ['Келлай Эйвери','Судмедэксперт','m',14],['Макс Трэверс','Невыразимец','m',15],
 ['Сьюзан Тэйт','Стажёр Аврората','f',16],['Джорджи Калпепер','Судмедэксперт','f',17],
 ["Джон Долиш","Старший аврор","m",18],
 ["Марлин МакКиннон","Стажёр Аврората","f",19],
 ["Чарити Бербидж","Магловские изобретения","f",20],
 ["Лили Поттер","Стажёр Аврората","f",21],
 ["Регулус Блэк","Конфедерация магов","m",22],
 ["Сириус Блэк","Стажёр Аврората","m",23],
 ["Дирк Крессвел","Связи с гоблинами","m",24],
 ["Барти Крауч-младший","Стажёр стирателей памяти","m",25],
 ["Карадок Дирборн","Стажёр Аврората","m",26],
 ["Рудольфус Лестрейндж","Магический надзор","m",28],
 ["Ремус Люпин","Стажёр Аврората","m",29],
 ["Питер Петтигрю","Стажёр Аврората","m",30],
 ["Джеймс Поттер","Стажёр Аврората","m",31],
 ["Гидеон Пруэтт","Опасные существа","m",32],
 ["Эван Розье","Конфедерация магов","m",33],
 ["Артур Уизли","Магловские изобретения","m",34],
 ["Миллисент Бэгнольд","Министр магии","f",35]
];
// Fictional extras for this run.
const extras = [
 ["Э. Мосс","Каминная сеть","f",36],
 ["Ф. Фокс","Портальное управление","m",37],
 ["С. Кин","Отдел кадров","f",38],
 ["В. Грант","Реестр анимагов","m",39],
 ["Н. Грин","Архивариус","f",40],
 ["Б. Бакстер","Служба охраны","m",41],
 ["П. Кирк","Канцелярия","f",42],
 ["У. Бирч","Испытатель мётел","m",43],
 ["О. Пайк","Каминная сеть","m",44]
];
// A portrait ID stays paired with its costume even when the roster changes.
const list = (items,offset)=>items.map(([name,job,sex='m',slot],i)=>{const id=slot??i;return {name,job,sex,forum:!offset,portrait:id,seed:(id+33)*421}});
const unit=v=>Math.min(1,Math.max(0,v));
const between=(a,b)=>a+(b-a)*Math.random();
function shuffle(xs) {
  xs=xs.slice();
  for(let i=xs.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}
  return xs;
}
const closing=.32;
// A pair may appear in either order. The first two ambushes and the first
// two impostors always include both of their respective species.
function pairs(n,a,b){
  const out=[];
  while(out.length<n)out.push(...shuffle([a,b]));
  return out.slice(0,n);
}
function rush(i,arrival,lane,variant,style='pursuit',last){
  const level=i/17, chase=style==='pursuit',empty=!arrival;
  const hit=empty?between(3.4,4.2):arrival+(i===0?1.69:between(1.2,1.66)-level*.27);
  const start=chase?hit-between(1.22,1.55):hit-between(1.43,1.82);
  // A pursuer is already visible over the runner's shoulder before it screams.
  const enter=chase?Math.max(.5,(last?.enter??0)+.33,Math.min(start-.26,hit-between(3.16,3.8))):start;
  const person={name:'',job:'',sex:'m',forum:false,portrait:-1,seed:421*(300+i)};
  return {person,mask:false,near:false,side:Math.sign(lane),variant,enter,start,hit,lane,style};
}
function disguise(i,arrival,lane,variant,near,last){
  const level=i/17;
  const duration=between(3.22,4.02)-level*.25;
  const enter=last?Math.max(.52,last.enter+.61,arrival+between(.88,1.44)-duration):between(.67,1.84);
  const at=enter+duration;
  // The door is the end of one uninterrupted approach. The reveal takes
  // place on the final steps; it never inserts a pause at the threshold.
  const hit=Math.max(at,arrival+between(1.13,1.52)-level*.15);
  const start=hit-(near?between(1.07,1.31)-level*.13:between(1.21,1.51)-level*.16);
  return {person:null,mask:true,near,quiet:!near,side:Math.sign(lane),variant,enter,at:hit,start,hit,lane,
    style:near?'threshold':'creep',pace:between(.88,1.1),offset:Math.random()};
}
function plan(){
  const main=shuffle(list(forum,0)), staff=shuffle(list(extras,100));
  const attacks=['rush',...shuffle(['mask','rush','mask','mask','rush']),
    ...shuffle(['mask','rush','mask','mask','rush','mask']),
    ...shuffle(['mask','mask','rush','mask','mask'])];
  // One quiet stop interrupts the attacks, in a different place each night.
  attacks.splice(2+Math.floor(Math.random()*14),0,'none');
  // A second boarding queue is required before a lone double can use the
  // second mask. Ensure enough already-boarded faces even on a run of masks.
  if(attacks.slice(1,4).every(x=>x==='mask')){
    const j=attacks.indexOf('rush',4);attacks[j]='mask';attacks[3]='rush';
  }
  const masked=pairs(11,2,3), direct=pairs(6,0,1);
  // Two real queues are replaced by lone doubles. Keep an earlier boarding
  // in reach even when the last person on the first stop was an NPC.
  const alone=[1+Math.floor(Math.random()*2),6+Math.floor(Math.random()*2)];
  const [a,b]=shuffle(['tower','mantle']),[d,e]=shuffle(['tentacles','vampire']);
  // Both boggart and hag keep a full-body reveal. The others have two
  // possible distances and the inverted head makes one appearance per run.
  const deck=[[d,false],[a,false],[b,true],[e,true],[null,false],[null,true],
    [b,false],[a,true],[e,false],['inverted',Math.random()<.42],[d,true]];
  const styles=['pursuit','pounce','pounce','pursuit','pursuit','pursuit'];
  const counts=[2,...shuffle([1,1,2,2,2,2,3,3,3,3,3,4,4,4,4])];
  const secondary=shuffle([...main.splice(counts.length),...staff]);
  let r=0,m=0;
  return stations.map(([name,tile],i)=>{
    const level=i/17,type=attacks[i],solo=type==='mask'&&alone.includes(m);
    const count=solo?0:counts.shift();
    const persons=solo?[]:shuffle([main.shift(),...secondary.splice(0,count-1)]);
    const side=Math.random()<.5?1:-1,style=type==='rush'?styles[r]:null;
    let arrival=0,prevEnter=0;
    const queue=persons.map((person,j)=>{
      const last=j===count-1;
      const panic=(last&&style==='pursuit')||Math.random()<.24;
      const duration=panic?between(2.85,3.38):between(3.55,4.02)-level*.23;
      const gap=last&&type==='none'&&Math.random()<.52?between(2.7,3.2):between(1.22,2.1)-level*.18;
      const enter=j?Math.max(prevEnter+.42,arrival+gap-duration):
        i===0?.52:Math.random()<.23?between(1.45,2.01):between(.31,.88);
      prevEnter=enter;arrival=enter+duration;
      const lane=side*(j%2?-1:1)*between(.83,1.13);
      return {person,enter,at:arrival,lane,got:false,pace:between(.89,1.09),
        panic,burst:panic?between(.21,.46):0,offset:Math.random()};
    });
    let foe=null;
    const last=queue[queue.length-1],lane=last?-last.lane:side;
    if(type==='mask'){
      const [effect,near]=deck[m];
      foe=disguise(i,arrival,lane,masked[m],near,last);
      if(effect)foe.effect=effect;
      m++;
    }else if(type==='rush'){
      foe=rush(i,arrival,lane,direct[r++],style,last);
    }
    return {i,name,tile,queue,foe,arrival,type};
  });
}
function assignMask(stops,i){
  const b=stops[i];
  if(!b.foe?.mask)return;
  // Only actual earlier boardings count. A face can be borrowed once, and
  // never from this stop's queue, a future stop or anyone left at the kerb.
  const pool=new Set();
  for(let k=0;k<i;k++){
    const prev=stops[k];
    for(const q of prev.queue)if(q.got&&q.person.forum)pool.add(q.person);
    if(prev.foe?.mask)pool.delete(prev.foe.person);
  }
  if(pool.size){
    if(!pool.has(b.foe.person))b.foe.person=[...pool][Math.floor(Math.random()*pool.size)];
  }else{
    b.type='rush';
    b.foe=rush(i,b.arrival,b.foe.lane,Math.random()<.5?0:1,'pursuit',b.queue[b.queue.length-1]);
  }
}
// Integrated step frequency is shared by the animation and shoe sounds.
function stride(q,u){
  const burst=q.panic?Math.max(0,u-q.burst):0;
  const sprint=burst<.2?burst*burst/.4:burst-.1;
  return (q.offset||0)+(q.at-q.enter)*((q.pace||1.04)*u+.77*sprint);
}
class Run{
  constructor(onCue=()=>{}){
    this.cue=onCue;this.stops=plan();this.total=this.stops.reduce((s,b)=>s+b.queue.length,0);
    this.count=0;this.next(0);
  }
  next(i){
    assignMask(this.stops,i);
    this.i=i;this.stop=this.stops[i];this.mode='stop';this.time=0;this.since=0;this.shutAt=Infinity;
    this.hitAt=Infinity;this.hitStart=Infinity;this.struck=false;this.confined=false;this.revealed=false;this.last=null;this.lastStep=-1;this.stepper=null;
    this.cue('open');
  }
  get active(){return this.mode==='stop'&&!isFinite(this.shutAt)&&this.time>=.48}
  get boarders(){return this.stop.queue.filter(p=>p.got).length}
  get lost(){return this.stop.queue.length-this.boarders}
  get closure(){return Math.max(1-unit(this.time/.47),unit((this.time-this.shutAt)/closing))}
  get target(){let q=this.stop.queue.find(p=>!p.got&&this.time>=p.enter);
    if(q)return q;
    let f=this.stop.foe;
    if(f&&f.mask&&this.time>=f.enter)return f;
    return null;
  }
  close(){
    if(!this.active)return false;
    this.shutAt=this.time;this.cue('shut');let f=this.stop.foe;
    if(f&&this.time>=f.enter){
      // Compress only the remaining distance after the lever is pulled.
      // Keep the moment of contact unchanged on a last-second close.
      this.confined=true;
      this.hitAt=Math.min(f.hit,this.time+(f.mask?1.38:1.07));
      this.hitStart=f.start<=this.time?f.start:
        this.shutAt+2*(f.start-this.shutAt)/(1+Math.sqrt(1+4*(f.hit-this.hitAt)*(f.start-this.shutAt)/(this.hitAt-this.shutAt)**2));
    }
    return true;
  }
  get attackTime(){return this.confined?this.hitAt:this.stop.foe?.hit??Infinity}
  // The animation always evaluates the same path. Its clock changes speed
  // continuously at the click, and ticks at real speed after contact.
  get threatTime(){
    const t=this.time,f=this.stop.foe;
    if(!this.confined||t<=this.shutAt)return t;
    if(t>=this.hitAt)return f.hit+(t-this.hitAt);
    const p=(t-this.shutAt)/(this.hitAt-this.shutAt);
    return t+(f.hit-this.hitAt)*p*p;
  }
  get changeTime(){return this.confined?this.hitStart:this.stop.foe?.start??Infinity}
  set(mode){this.mode=mode;this.since=0;}
  tick(dt){
    if(this.mode==='lost'||this.mode==='won')return;
    this.since+=dt;
    if(this.mode==='breach'){if(this.since>=1.68)this.set('lost');return}
    if(this.mode==='drive'){
      if(this.since>=2.48){
        if(this.i===17){this.set('won');this.cue('win')}
        else this.next(this.i+1);
      }
      return;
    }
    this.time+=dt;
    let t=this.time, b=this.stop;
    for(const q of b.queue)if(!q.got&&q.at<=Math.min(t,this.shutAt)){
      q.got=true;this.count++;this.last=q;this.cue('board');
    }
    const q=this.target;
    if(this.active&&q){
      const u=unit((t-q.enter)/(q.at-q.enter)),step=Math.floor(stride(q,u)*2+.5);
      if(q!==this.stepper||step!==this.lastStep){
        this.stepper=q;this.lastStep=step;
        if(u>.08)this.cue('step',u);
      }
    }
    if(b.foe&&(this.confined||!isFinite(this.shutAt))){
      if(!this.revealed&&t>=this.changeTime){this.revealed=true;this.cue(b.foe.effect||(b.foe.mask?'change':'leap'),b.foe.variant)}
      if(!this.struck&&t>=this.attackTime){
        if(this.shutAt+closing>this.attackTime+1e-8){
          this.set('breach');this.cue('breach',b.foe.variant);return;
        }
        this.struck=true;b.impact=true;this.cue('impact',b.foe.variant);
      }
    }
    if(t>=(this.confined?this.hitAt+1.18:this.shutAt+.94)){
      this.struck=false;this.set('drive');this.cue('drive')
    }
  }
}
Run.stride=stride;
Run.capacity=forum.length+extras.length;
Run.forumCount=forum.length;
Run.manifest=()=>list(forum,0).concat(list(extras,100));
world.BusRun=Run;
})(typeof window==='undefined'?globalThis:window);
