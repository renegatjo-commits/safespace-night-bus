'use strict';
const $=id=>document.getElementById(id);
const cap=x=>Math.min(1,Math.max(0,x));
const ease=x=>{x=cap(x);return x*x*(3-2*x)};
const mix=(x,y,q)=>x+(y-x)*q;
function randgen(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function icon(el,name){
  const paths={
    full:'M1 1h6v2H3v4H1zM10 1h6v6h-2V3h-4zM1 10h2v4h4v2H1zM14 10h2v6h-6v-2h4z',
    less:'M1 5h4V1h2v6H1zM10 1h2v4h4v2h-6zM1 10h6v6H5v-4H1zM10 10h6v2h-4v4h-2z',
    pause:'M3 2h4v13H3zM10 2h4v13h-4z',
    speaker:'M0 6h3l5-4v13l-5-4H0zM10 5h1l2 2v3l-2 2h-1V10h1V7h-1zM12 2h1l4 4v5l-4 4h-1v-2l3-3V7l-3-3z',
    mute:'M0 6h3l5-4v13l-5-4H0zM10 5h2l5 5v2h-2l-5-5z M15 5h2v2l-5 5h-2v-2z',
    crew:'M7 2h4v1h1v5h-1v1H7V8H6V3h1zM6 10h6l2 2v4H4v-4zM1 4h3v4H1zM0 10h4l-2 3v2H0zM14 4h3v4h-3zM14 10h3v5h-1v-2z',
    door:'M0 1h8v15H0zM2 3v10h4V3zM9 1h8v15H9zM11 3v10h4V3z',
    ticket:'M0 3h17v4l-2 1v1l2 1v4H0v-4l2-1V8L0 7zM11 4v2h1V4zM11 8v1h1V8zM11 11v2h1v-2zM4 6v1h5V6zM4 9v1h4V9z',
    book:'M0 2h5l3 2 3-2h6v12h-6l-3 2-3-2H0zM2 4v8h3l2 1V6L5 4zM10 6v7l2-1h3V4h-3z',
    pass:'M0 3h7V1h3v2h7v12H0zM1 5v9h15V5zM4 6h2v1h1v2H6v1H4V9H3V7h1zM2 11h6v2H2zM10 7h5v1h-5zM10 10h4v1h-4z'
  };
  const cv=document.createElement('canvas'), c=cv.getContext('2d');cv.width=cv.height=17;
  c.fillStyle='#eadabb';c.fill(new Path2D(paths[name]),name==='mute'?'nonzero':'evenodd');
  const im=c.getImageData(0,0,17,17);
  for(let i=3;i<im.data.length;i+=4)im.data[i]=im.data[i]>97?255:0;
  c.putImageData(im,0,0);el.replaceChildren(cv)
}
document.querySelectorAll('[data-pic]').forEach(n=>icon(n,n.dataset.pic));
(function lettering(){
  const c=$('title').getContext('2d'),rnd=randgen(3997);
  const post='0 0 25 0 20 5 20 62 25 67 0 67 5 62 5 5';
  const right='29 0 54 0 49 5 49 62 54 67 29 67 34 62 34 5';
  const glyphs={
    Н:[post,right,'16 31 26 31 39 24 39 37 26 37 16 42'],
    О:['1 10 14 0 40 0 53 10 53 57 40 67 14 67 1 57','!17 10 23 5 31 5 37 11 37 57 31 62 23 62 17 56'],
    Ч:[right,'0 0 25 0 20 5 20 29 25 34 38 34 38 40 15 40 5 32 5 5'],
    Й:[post,right,'14 47 37 8 37 22 17 57','10 -11 17 -11 22 -8 32 -8 37 -11 44 -11 37 -3 17 -3'],
    Р:[post,'16 0 41 0 52 9 52 32 42 40 17 40 17 34 31 34 36 29 36 11 31 6 16 6'],
    Ы:['0 0 22 0 18 5 18 61 24 61 29 56 29 40 24 35 17 35 17 29 33 29 42 37 42 59 33 67 0 67 4 62 4 5','42 0 65 0 61 5 61 62 65 67 42 67 47 62 47 5'],
    Ц:[post,right,'17 61 53 61 53 77 43 67 16 67'],
    А:['0 67 5 61 23 6 19 0 36 0 54 61 59 67 31 67 36 62 33 51 15 51 12 62 17 67','!17 45 25 17 32 45'],
    Ь:[post,'17 25 40 25 52 34 52 58 41 67 15 67 15 61 30 61 36 55 36 37 30 31 17 31']
  };
  const W=356,H=184;
  function row(word,y,warm){
    const mask=new Uint8Array(W*H);
    let at=warm?7:9;
    for(const ch of word){
      for(const path of glyphs[ch]){
        const v=path.replace('!','').split(' ').map(Number);
        for(let j=-12;j<78;j++)for(let x=0;x<65;x++){
          let inside=false;
          for(let a=0,b=v.length-2;a<v.length;b=a,a+=2){
            if((v[a+1]>j)!==(v[b+1]>j)&&x<(v[b]-v[a])*(j-v[a+1])/(v[b+1]-v[a+1])+v[a])inside=!inside;
          }
          if(inside)mask[(j+y)*W+x+at]=path[0]!=='!'?1:0;
        }
      }
      at+=ch==='Ы'?66:ch==='А'?58:57;
    }
    const colors=warm?['#ffb294','#ff8364','#ec5d44','#d64432','#c03123','#a5231e','#851614','#661511','#3e0f0d']:['#fff9e7','#f7edd4','#e7e1ca','#d9d5bf','#c6c5b0','#a4a892','#838f7f','#66776a','#37443d'];
    for(let i=0;i<mask.length;i++)if(mask[i]){
      const x=i%W,j=Math.floor(i/W),depth=(j-y)/67;
      let ix=1+Math.floor(depth*3.1+rnd()*.8+(warm?.42:0));
      if(!mask[i-W]||!mask[i-1])ix=0;
      if(!mask[i+W]||!mask[i+1])ix=6;
      if(rnd()<.062)ix+=Math.floor(rnd()*5);
      if(rnd()<.026)ix--;
      if(rnd()<.007){c.clearRect(x,j,1,1+Math.floor(rnd()*3));continue}
      c.fillStyle=colors[Math.max(0,Math.min(8,ix))];c.fillRect(x,j,1,1);
      if(!mask[i+W]&&rnd()<.17){
        const h=Math.floor(rnd()*(warm?14:7));
        c.fillStyle=colors[6];c.fillRect(x,j+1,1,h);if(h>=7)c.fillRect(x,j+1,2,4);
      }
    }
    for(let a=0;a<63;a++){
      let i=~~(rnd()*W),j=y+~~(rnd()*67);
      for(let k=0;k<14;k++,j++){if(mask[j*W+i]&&rnd()>.26)c.clearRect(i,j,1,1);if(rnd()<.48)i--}
    }
  }
  row('НОЧНОЙ',14,false);row('РЫЦАРЬ',96,true);
})();
const Lever=(()=>{
  const c=$('handle').getContext('2d');
  function block(x,y,w,h,tone){c.fillStyle=tone;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function oval(x,y,a,b,tone){
    for(let i=-b;i<=b;i++){
      const n=Math.round(a*Math.sqrt(1-i*i/(b*b)));
      block(x-n,y+i,n*2+1,1,tone)
    }
  }
  function screw(x,y){
    oval(x,y,3,3,'#0e0b0b');oval(x,y-1,2,2,'#ac8159');block(x-2,y-1,5,1,'#482b21');block(x-1,y-3,3,1,'#f8ce90')
  }
  function knob(x,y){
    const R=25;
    for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){
      const d=(i*i+j*j)/625;if(d>1)continue;
      let z=Math.sqrt(1-d),shine=(-.58*i-.68*j)/25+z*.55;
      const val=Math.max(0,Math.min(11,Math.floor(4.8+shine*5.25+((i*j)%7)*.069)));
      const list=['#1b080a','#3e080d','#55090d','#710a10','#8e0d11','#af1213','#c62319','#d83120','#e83b24','#fb5130','#ff8253','#ffbd81'];
      const m=d>.91?(i+j<3?'#fb7950':'#290509'):val<2&&d>.76?'#b32318':list[val];
      block(x+i,y+j,1,1,m)
    }
    block(x-14,y-14,11,3,'#ffd9a1');block(x-11,y-16,9,3,'#ffb080');block(x-16,y-11,6,3,'#ffd6a8');block(x-18,y-6,3,3,'#ffb67e');block(x+12,y+15,4,2,'#ea4d24')
  }
  let prev=-1;
  return function(closure){
    const n=Math.round(closure*22);if(n===prev)return;prev=n;const q=ease(n/22);
    c.clearRect(0,0,92,144);
    block(5,84,82,57,'#060608');block(8,81,76,58,'#060609');
    block(8,86,76,50,'#544038');block(9,86,74,2,'#b18664');block(10,89,72,45,'#251d1d');
    block(12,91,68,25,'#4e3931');block(12,92,68,22,'#1c1517');
    block(10,116,72,1,'#a27555');block(11,119,70,14,'#140f12');
    for(let i=0;i<8;i++){block(16+i*8,93,4,3,'#a17a4f');block(16+i*8,111,4,2,'#704427')}
    oval(46,102,25,11,'#443531');oval(46,99,25,11,'#171418');oval(46,98,22,10,'#65544b');
    oval(46,97,19,8,'#1d191b');oval(46,96,16,6,'#08070b');
    for(let x of [13,79])for(let y of [89,127])screw(x,y);
    const k=39+q*21,b=32+q*49;
    const steel=['#09090e','#140d10','#574236','#bea783','#c3b598','#f9e1b8','#a88868','#6b5650','#534541','#483736','#382e32','#1c181c','#785441','#141116','#0c0b10'];
    for(let i=96;i>b;i--){
      const x=Math.round(46+(k-46)*(96-i)/(96-b));
      for(let j=0;j<15;j++)block(x+j-7,i,1,1,steel[j])
    }
    oval(k,b+21,10,5,'#160d0e');oval(k,b+20,10,4,'#a78059');oval(k,b+18,10,4,'#603729');
    oval(k,b+1,28,28,'#11080b');knob(Math.round(k),Math.round(b))
  }
})();
