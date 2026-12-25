// Draw textures once, then let Cocos compose and animate the sprites.
const Art = (() => {
  const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
  const brush = 'Brush, KaiTi, serif';
  const gold = '#ffdfa0', pale = '#fff6d9';
  const images = {};
  async function load() {
    await Promise.all(['valley.webp','cat0.svg','cat1.svg','cat2.svg'].map(async path => {
      const image = new Image();
      image.src = 'assets/'+path;
      await image.decode();
      images[path.split('.')[0]] = image;
    }));
    await document.fonts.load('48px Brush').catch(() => {});
  }
  function paint(w,h,draw,scale=1) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w*scale); c.height = Math.ceil(h*scale);
    const g = c.getContext('2d');
    g.scale(scale,scale);
    g.lineJoin = g.lineCap = 'round';
    draw(g);
    return c;
  }
  function grad(g,y,h,...colors) {
    const s = g.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i) => s.addColorStop(i/(colors.length-1),c));
    return s;
  }
  function style(g,fill,stroke,width=1) {
    if (fill) { g.fillStyle=fill; g.fill(); }
    if (stroke) { g.strokeStyle=stroke; g.lineWidth=width; g.stroke(); }
  }
  function box(g,x,y,w,h,r,fill,stroke,l) {
    g.beginPath();g.roundRect(x,y,w,h,r);style(g,fill,stroke,l);
  }
  function disc(g,x,y,r,fill,stroke,l) {
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);style(g,fill,stroke,l);
  }
  function path(g,d,fill,stroke,l=1) {
    const p = new Path2D(d);
    if (fill) {g.fillStyle=fill; g.fill(p);}
    if (stroke) {g.lineWidth=l;g.strokeStyle=stroke;g.stroke(p);}
  }
  function txt(g,s,x,y,size,color=pale,weight=600,family=font,align='center',outline=null,thick=3) {
    g.font=`${weight} ${size}px ${family}`;
    g.textAlign=align;g.textBaseline='middle';
    if (outline) {g.strokeStyle=outline; g.lineWidth=thick;g.strokeText(s,x,y);}
    g.fillStyle=color;g.fillText(s,x,y);
  }
  function shadow(g,blur,x=0,y=4,c='#001b23a8') {
    g.shadowBlur=blur;g.shadowColor=blur?c:'transparent';g.shadowOffsetX=x;g.shadowOffsetY=y;
  }
  function local(g,x,y,scale,fn,rotation=0) {
    g.save();g.translate(x,y);g.rotate(rotation);g.scale(scale,scale);fn();g.restore();
  }
  function pair(g,draw) {
    g.save();draw();g.scale(-1,1);draw();g.restore();
  }
  function flower(g,x,y,r,color) {
    local(g,x,y,r/16,() => {
      for (let i=0;i<5;i++) {
        g.rotate(Math.PI*.4);
        path(g,'M0 0C-15 -7 -6 -19 0 -15C6 -19 15 -7 0 0Z',color);
      }
      disc(g,0,0,3.5,'#ffe3a0');
    });
  }
  function flourish(g,x,y,k,c) {
    local(g,x,y,k,()=>{
      path(g,'M0 0H57C80 0 76 -23 63 -22C50 -21 52 -6 60 -8C66 -9 66 -15 62 -15M18 -6H33C30 -19 48 -26 55 -18M20 6H100Q112 6 115 -3Q117 -10 110 -10Q105 -10 107 -5M80 0H92C105 0 101 -17 89 -12Q85 -10 83 -7M44 12H85',null,c,2.2);
    });
  }
  function coin(g,x,y,k=1) {
    local(g,x,y,k,()=>{
      disc(g,0,2,14,'#8a431a','#522814',1.6);
      disc(g,0,0,14,grad(g,-15,30,'#fff8b0','#fcb03f','#ffdb68'),'#ffdf84',1.4);
      disc(g,0,0,10,'#eda235','#b3681b',1.2);
      box(g,-4.3,-4.3,8.6,8.6,1,'#8a4824','#ffe995',1.5);
      path(g,'M-10 -4Q-7 -11 0 -11',null,'#fffabd',2);
    });
  }
  function rosette(g,x,y,r,c) {
    local(g,x,y,r/100,()=>{
      for (const a of [72,76,94,100]) disc(g,0,0,a,null,c,1.2);
      for(let i=0;i<12;i++) {
        g.rotate(Math.PI/6);
        path(g,'M0 -29Q-22 -52 0 -68Q22 -52 0 -29M0 -40L-5 -54L0 -61L5 -54ZM-20 -78Q0 -101 20 -78M-10 -82L0 -89L10 -82Z',null,c,1.3);
        disc(g,0,-96,1.9,c);
      }
      flower(g,0,0,25,c);
    });
  }
  function felt(g,w) {
    const m=w/2;
    function arc(y,fill,line,thick) {
      g.beginPath();g.moveTo(-3,930);g.lineTo(-3,y+132);
      g.bezierCurveTo(w*.185,y-44,w*.815,y-44,w+3,y+132);
      g.lineTo(w+3,930);g.closePath();style(g,fill,line,thick);
    }
    shadow(g,20,0,-6,'#06201e80');
    arc(215,'#351f1c','#49251a',6);shadow(g,0);
    for (const [y,c,t] of [[215,'#efb564',3],[220,'#9f572a',5],[224,'#4b2821',4],[231,'#834326',10],[232,'#ba6937',2],[237,'#3e241e',3],[241,'#fee293',3],[245,'#be7d37',5],[249,'#39291c',3]]) arc(y,null,c,t);
    const s = g.createRadialGradient(m,455,20,m,475,w*.62);
    s.addColorStop(0,'#238571');s.addColorStop(.44,'#106d60');s.addColorStop(.86,'#054740');s.addColorStop(1,'#042d32');
    arc(252,s,'#072f2b',5);g.save();g.clip();
    // Fine textile grain and a subdued wave pattern around the rim.
    const fabric=paint(160,160,b=>{
      let seed=19;
      const grain=b.createImageData(160,160);
      for (let i=0;i<grain.data.length;i+=4) {
        seed=seed*16807%2147483647;
        const a = seed%2 ? 255:0;
        grain.data.set([a,a,a,(seed%12)],i);
      }
      b.putImageData(grain,0,0);
    });
    g.fillStyle=g.createPattern(fabric,'repeat');g.fillRect(0,200,w,700);
    const wave = paint(60,30,b=>{
      b.strokeStyle='#c5f2b0';b.lineWidth=1;
      for (let j=0;j<3;j++) for (let i=-1;i<2;i++) for(let r=5;r<=30;r+=5) {
        b.beginPath();b.arc(i*60+(j%2)*30,15+j*15,r,Math.PI*1.17,Math.PI*1.83);b.stroke();
      }
    },1);
    g.globalAlpha=.056;g.fillStyle=g.createPattern(wave,'repeat');g.fillRect(0,230,w,640);
    g.globalAlpha=1;
    g.fillStyle=grad(g,470,365,'#052d3300','#02252d33','#031f26cc');g.fillRect(0,470,w,435);
    for(const [y,c,l] of [[257,'#052c2b88',7],[275,'#d2b563b3',2],[281,'#bfa86980',1]])arc(y,null,c,l);
    g.globalAlpha=.12;
    rosette(g,m,438,137,'#edd595');
    local(g,m,460,1,()=>pair(g,()=>{
      flourish(g,224,-58,1.1,'#c2d594');flourish(g,335,46,.86,'#c2d594');
      flourish(g,214,22,.68,'#c2d594');
    }));
    g.restore();
    box(g,0,817,w,85,0,grad(g,817,83,'#134940','#0a3434','#092b2d'));
    box(g,0,815,w,4,0,'#432b20');box(g,0,816,w,2,0,'#c39150');box(g,0,823,w,1,0,'#b1935355');
  }
  const iconPaths={
    sound:'M-16 -6H-10L-1 -14V14L-10 6H-16Z M5 -7Q13 0 5 7M10 -13Q25 0 10 13',
    mute:'M-16 -6H-10L-1 -14V14L-10 6H-16Z M7 -6L18 6M18 -6L7 6',
    help:'M0 -10Q-6 -15 -17 -13V11Q-6 9 0 14Q6 9 17 11V-13Q6 -15 0 -10V14M-12 -6L-6 -5M6 -5L12 -6M-12 0L-6 1M6 1L12 0',
    reset:'M-14 -4A15 15 0 1 1 -13 8M-15 -14V-3H-4',
    close:'M-10 -10L10 10M10 -10L-10 10',
    auto:'M-14 -8H14Q17 -8 17 -4V10Q17 13 13 13H-13Q-17 13 -17 10V-4Q-17 -8 -14 -8ZM0 -8V-14M-2 -15H2M-7 0V4M7 0V4M-21 -1V6M21 -1V6',
    count:'M-13 -14H13V14H-13Z M-7 -7H7M-7 0H-5M-1 0H1M5 0H7M-7 7H-5M-1 7H1M5 7H7',
    hand:'M-13 9L-17 -8L-6 -12M-8 7L-9 -12L3 -13M-2 -9L12 -6L8 13L-6 10Z',
  };
  function icon(g,name,x,y,k=1,color=gold) {
    local(g,x,y,k,()=>path(g,iconPaths[name],null,color,2.7));
  }
  function circleButton(g,x,y,name) {
    shadow(g,6,0,3);disc(g,x,y,30,'#143d3a','#603924',3);shadow(g,0);
    disc(g,x,y,29,grad(g,y-30,60,'#32615a','#102f2f'),'#f6cd83',2.2);
    disc(g,x,y,25,null,'#f7cf863d');icon(g,name,x,y,.92,pale);
  }
  function background(w) {
    return paint(w,900,g=>{
      g.fillStyle='#0c393c';g.fillRect(0,0,w,900);
      g.drawImage(images.valley,0,0,w,560);
      g.fillStyle=grad(g,0,150,'#08283177','#0b322700');g.fillRect(0,0,w,150);
      felt(g,w);
      shadow(g,8,1,4,'#1e1918d9');
      txt(g,'云间斗地主',36,57,55,grad(g,30,46,'#fffbde','#ffe097'),400,brush,'left','#452a1b',6);
      shadow(g,0);
      box(g,318,31,29,49,6,'#b43c2a','#ffd48f',1.6);
      txt(g,'经',332,44,18,'#ffeec5',600);txt(g,'典',332,66,18,'#ffeec5',600);
    },1.25);
  }
  const suitPaths = [
    'M0 17C-5 11 -18 4 -18 -6C-18 -18 -5 -21 0 -11C5 -21 18 -18 18 -6C18 4 5 11 0 17Z',
    'M-4 -2C-18 -25 18 -25 4 -2C21 -13 23 14 9 12Q2 11 1 6Q2 14 8 17H-8Q-2 14 -1 6Q-3 11 -9 12C-23 14 -21 -13 -4 -2Z',
    'M0 -19L15 0L0 19L-15 0Z',
    'M0 -19C-6 -12 -17 -6 -17 2C-17 14 -5 14 -1 6Q-2 14 -8 17H8Q2 14 1 6C5 14 17 14 17 2C17 -6 6 -12 0 -19Z'
  ];
  function suit(g,i,x,y,k,c) {local(g,x,y,k,()=>path(g,suitPaths[i],c));}
  const cache = new Map();
  function card(id,selected=false,small=false,covered=false) {
    const key = `${id}:${selected}:${small}:${covered}`;
    if (cache.has(key)) return cache.get(key);
    const c = paint(160,224,g=>{
      shadow(g,8,-2,5,'#00161b7a');
      box(g,9,9,142,205,12,'#d7c6a8','#5a422f70',1.4);shadow(g,0);
      box(g,9,7,142,203,12,grad(g,7,203,'#fffffc','#fffef7','#f3e8d6'),selected?'#ffbc33':'#c4b99e',selected?5:1.7);
      if(id===-1) {
        box(g,14,12,132,193,9,grad(g,12,193,'#d65538','#9b2c20','#7a231e'),'#fff5ce',3);
        g.save();box(g,18,16,124,185,7);g.clip();
        for(let i=-300;i<310;i+=16) {
          path(g,`M${i} 0l205 205M${i} 0l-205 205`,null,'#ffdc8442',2);
        }
        g.restore();box(g,21,19,118,179,6,null,'#f6d084',3);
        box(g,27,25,106,167,5,null,'#ffc98e',1.6);
        disc(g,80,108,47,'#9c2a20','#ffcf75',3);rosette(g,80,108,44,'#ffde91');
        for (const y of [44,173]) flower(g,80,y,11,'#ffdb98');
        return;
      }
      const r=Landlord.rank(id), i=id%4;
      const color=(id===53 || (id<52 && i%2===0))?'#d32e32':'#1c2738';
      if (r<16) {
        const x=small?44:38;
        const size=small?69:55;
        g.save();g.translate(x,small?53:47);g.scale(r===10 ? .77 : .92,1);
        txt(g,Landlord.names[r],0,0,size,color,700,'Arial, sans-serif');g.restore();
        suit(g,i,x,small?112:97,small?1.48:1,color);
        if (!small) {
          if (!covered) suit(g,i,101,134,1.86,color);
          g.globalAlpha=.075;suit(g,i,40,174,1.37,color);g.globalAlpha=1;
        } else suit(g,i,103,158,1.4,color);
      } else {
        const x=small?50:38;
        txt(g,r===17?'大':'小',x,small?55:42,small?58:40,color,800);
        txt(g,'王',x,small?115:88,small?58:40,color,800);
        local(g,covered?39:small?90:93,small?161:144,covered ? .51 : .9,()=>{
          path(g,'M-33 11L-45 -18L-17 -10L0 -38L16 -10L42 -19L32 11Z',color,'#bf8f43',2.5);
          box(g,-31,14,61,8,3,color);disc(g,0,-9,6,'#ffe9a0');
          for (const [x,y] of [[-45,-18],[0,-38],[42,-19]]) disc(g,x,y,5,'#f8cd68','#a2622e',1.5);
        });
        if (!small) txt(g,'JOKER',covered?39:88,182,covered?13:17,color,700,'Georgia');
      }
      if (selected) {
        box(g,11,10,138,198,11,'#ffc34626','#ffcb4c',3);
        box(g,11,196,138,13,[0,0,10,10],'#efad31');
      }
    },small?1:1.5);
    cache.set(key,c);return c;
  }
  function avatar(g,i,x,y,r,active) {
    shadow(g,active?19:9,0,4,active?'#ffb343':'#03231db8');
    disc(g,x,y,r+7,'#432215','#69411d',2);shadow(g,0);
    disc(g,x,y,r+5,grad(g,y-r,2*r,'#fff7be','#ecaf4b','#8e5428','#f6c67b'));
    disc(g,x,y,r+1,'#56391f');g.save();disc(g,x,y,r-1);g.clip();
    g.drawImage(images['cat'+i],x-r,y-r,2*r,2*r);g.restore();
    if(active) disc(g,x,y,r+8,null,'#fff6a5',3);
  }
  function badge(g,x,y,label) {
    const boss=label==='地主';
    box(g,x-40,y-16,80,32,14,boss?'#b03720':'#17594b',gold,1.7);
    txt(g,label,x,y+1,20,boss?'#ffea9c':pale,700);
  }
  function button(g,x,y,w,label,kind='gold',pressed=false) {
    const jade=kind==='jade', disabled=kind==='off', orange=kind==='orange';
    const colors=jade?['#8acac0','#429c90','#1b756e','#145c5a']:orange?['#ffcc6b','#ffa540','#ec6327','#d0441b']:['#fff1a5','#ffda77','#ffbc44','#ef9b2b'];
    const edge=jade?'#123939':orange?'#87321a':'#90501e';
    const ink=jade?'#fff7d9':orange?'#fffceb':'#75350d';
    local(g,x,y+(pressed?4:0),pressed ? .97 : 1,()=>{
      if(disabled) g.globalAlpha=.52;
      shadow(g,9,0,5,'#062926b3');
      box(g,-w/2,-35,w,75,34,edge,'#432d20',2.2);shadow(g,0);
      box(g,-w/2,-35,w,69,34,grad(g,-35,69,...colors),'#ffe6a0',2.6);
      box(g,-w/2+5,-30,w-10,59,30,null,jade?'#baf5d3ad':'#fff6b2bb',1.7);
      path(g,`M${-w/2+17} -17 Q${-w/2+24} -28 ${-w/2+43} -28 H${w/2-43} Q${w/2-24} -28 ${w/2-17} -17`,null,'#fffce8a1',2.5);
      pair(g,()=>path(g,`M${w/2-18} 0l-5 -6 -5 6 5 6Z`,jade?'#b9e5c7':'#b366284d'));
      if(orange || jade) shadow(g,2,0,2,edge);
      txt(g,label,0,1,label.length>3?28:33,ink,800,font);
    });
  }
  function tray(g,m,r) {
    local(g,m,0,1,()=>{
      shadow(g,13,0,6);
      path(g,'M-153 -10H153V111L140 129V157Q140 174 121 174H-121Q-140 174 -140 157V129L-153 111Z',grad(g,0,180,'#10292d','#163d3c','#0a2c2e'),'#784120',6);
      shadow(g,0);
      path(g,'M-153 -10V111L-140 129V157Q-140 174 -121 174H121Q140 174 140 157V129L153 111V-10',null,'#f0c179',3);
      path(g,'M-146 -10V108L-133 126V155Q-133 167 -119 167H119Q133 167 133 155V126L146 108V-10',null,'#bb905f',1);
      const hidden=r.phase==='bid' || r.phase==='redeal';
      r.kitty.forEach((id,i)=>g.drawImage(card(hidden?-1:id,false,true),-122+83*i,6,78,110));
      path(g,'M-122 120H122 M0 130V156',null,'#b397647d',1.4);
      txt(g,'底分',-87,144,21,'#f4e3b4',500);txt(g,hidden?(r.base || '–'):r.base,-35,144,27,'#ffcb64',800);
      txt(g,'倍数',51,144,21,'#f4e3b4',500);txt(g,r.multiplier,103,144,r.multiplier>99?20:27,'#ffcb64',800);
    });
  }
  return {load,paint,txt,grad,disc,box,path,shadow,local,pair,coin,flourish,flower,avatar,badge,
    circleButton,icon,button,card,background,tray,gold,pale,font,brush};
})();
