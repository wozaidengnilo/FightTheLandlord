(() => {
  const {paint,txt,grad,disc,box,path,shadow,local,pair,coin,flourish,flower,avatar,badge,
    circleButton,icon,button,card,background,tray,gold,pale,font,brush} = Art;
  const {Round, identify, beats, options, types} = Landlord;
  const names = ['我','阿墨','桃夭']; // clockwise on screen: player, left, right
  const read = key => { try {return localStorage.getItem('cloud.'+key);} catch {return null;} };
  const save = (key,v) => { try {localStorage.setItem('cloud.'+key,v);} catch {} };
  const H = 900;
  const point = touch => ({x:touch.getLocation().x,y:H-touch.getLocation().y});
  const contains = (b,p) => Math.abs(p.x-b.x)<=b.w/2 && Math.abs(p.y-b.y)<=b.h/2;

  function sprite(parent, canvas, x, y, w, h, z=0) {
    const node=new cc.Sprite(canvas);
    node.setPosition(x,H-y);
    node.setScale(w/canvas.width,h/canvas.height);
    parent.addChild(node,z);
    return node;
  }
  function smallHand(g,ids,x,y,maxWidth,width=74) {
    const step = Math.min(width*.60,(maxWidth-width)/Math.max(1,ids.length-1));
    const left=x-(width+step*(ids.length-1))/2;
    ids.forEach((id,i)=>g.drawImage(card(id,false,true),left+i*step,y-width*.7,width,width*1.4));
  }
  function title(g,m,y,label,size=50) {
    const gap = size*label.length*.5+20;
    local(g,m,y,1,()=>pair(g,()=>{
      g.save();g.translate(gap,2);g.scale(.82,.82);
      path(g,'M0 0L8 -5L16 0L8 5ZM20 -1H97L119 0L97 1H20Z',gold);
      flourish(g,26,-3,.65,'#eecb85');g.restore();
    }));
    shadow(g,6,0,3);txt(g,label,m,y+1,size,grad(g,y-size*.5,size,'#ffffde','#ffd186'),400,brush,'center','#59401f',2.8);shadow(g,0);
  }
  function opponent(g,i,x,r) {
    const active=r.turn===i && r.phase!=='over';
    const role = r.phase==='play'||r.phase==='over';
    const n=r.hands[i].length;
    local(g,x,280,1,()=>{
      shadow(g,9,0,5);
      box(g,-82,32,164,95,27,grad(g,32,94,'#1b5448','#092e31'),'#c99856',2.2);
      shadow(g,0);
      avatar(g,i,0,-17,70,active);
      if (role) badge(g,0,44,r.landlord===i?'地主':'农民');
      txt(g,names[i],0,role?82:76,27,pale,700);
      if(role) {
        box(g,-55,103,110,42,20,'#112f2d','#daae65',1.6);
        icon(g,'hand',-26,124,.81,gold);txt(g,n,16,125,27,n<=2?'#ff8762':pale,700);
      } else {
        icon(g,'hand',-22,106,.66,gold);txt(g,n,15,107,23,gold,700);
      }
      if(active){path(g,'M-13 -113L0 -100L13 -113Z','#ffcf61','#7c421f',2);}
    });
  }
  function action(g,a,x,y,width,focus) {
    if (!a) return;
    if (typeof a==='string') {
      txt(g,a,x,y,35,gold,700,font,'center','#164139',4);return;
    }
    g.save();
    if (!focus) g.globalAlpha=.68;
    const w=Math.min(81,width/(1+(a.cards.length-1)*.5));
    smallHand(g,a.cards,x,y,width,w);
    if(a.cards.length>=3) txt(g,types[a.type],x,y+w*.71+13,21,gold,600,font,'center','#06362f',3);
    g.restore();
  }
  function counter(g,m,r) {
    const left = Array.from({length:15},(_,i)=>i<2?1:4);
    const known = new Set([...r.hands[0],...r.used]);
    for(const id of known) left[17-Landlord.rank(id)]--;
    local(g,m,220,1,()=>{
      box(g,-388,-40,776,79,18,'#092f2ff5','#dda964',2);
      for (let i=0;i<15;i++) {
        const x=(i-7)*50;
        txt(g,Landlord.names[17-i],x,-16,i<2?19:22,i===0?'#ff9674':pale,700);
        txt(g,left[i],x,16,24,left[i]?gold:'#63948a');
        if(i!==14)box(g,x+24,-25,1,50,0,'#fee9bd33');
      }
    });
  }
  const Table = cc.Layer.extend({
    ctor:function() {
      this._super();
      this.audio=new TableAudio(read('muted')==='true');
      this.score=Number(read('score'))||0;
      this.number=1;
      this.counter=false;
      this.cards=new Map();
      this.selected=new Set();
      this.widthGame=cc.winSize.width;
      this.buildTable();
      this.deal(0);
      this.scheduleUpdate();
      cc.eventManager.addListener({event:cc.EventListener.TOUCH_ONE_BY_ONE,swallowTouches:true,
        onTouchBegan:t=>this.down(point(t)),onTouchMoved:t=>this.drag(point(t)),
        onTouchEnded:t=>this.up(point(t)),onTouchCancelled:()=>{this.gesture=null;this.drawHUD();}},this);
    },
    buildTable:function() {
      const w=this.widthGame;
      this.back?.removeFromParent();
      this.back=sprite(this,background(w),w/2,H/2,w,H,-10);
      this.panel?.removeFromParent();
      this.surface=paint(w,H,()=>{},1.25);
      this.panel=sprite(this,this.surface,w/2,H/2,w,H,0);
    },
    resize:function(w) {
      if(this.widthGame===w) return;
      this.widthGame=w;this.gesture=null;
      this.buildTable();this.layoutHand();this.drawHUD();
      if(this.modal) this.open(this.modal);
    },
    deal:function(first) {
      this.overlay?.removeFromParent();this.overlay=null;
      this.modal=null;this.gesture=null;this.auto=false;
      this.audio.clearSpeech();
      this.r=new Round(first);
      this.selected.clear();this.note='';this.hintIndex=0;
      this.handNodesReset();this.layoutHand('deal');this.drawHUD();
      this.delay=.95;this.audio.effect(0);
    },
    handNodesReset:function() {
      for(const item of this.cards.values()) item.node.removeFromParent();
      this.cards.clear();
    },
    layoutHand:function(anim) {
      const ids=this.r.hands[0], m=this.widthGame/2;
      const step=Math.min(83,(this.widthGame-300)/Math.max(1,ids.length-1));
      for (const [id,item] of this.cards) {
        if (!ids.includes(id)) {item.node.removeFromParent();this.cards.delete(id);}
      }
      ids.forEach((id,i)=>{
        const delta=i-(ids.length-1)/2, rel=delta*step/(m-90);
        const up=this.selected.has(id), x=m+delta*step, y=683+17*rel*rel-(up?33:0);
        const prev=this.cards.get(id), covered=i<ids.length-1;
        if (prev && prev.x===x && prev.y===y && prev.up===up && prev.index===i && prev.covered===covered) return;
        const canvas=card(id,up,false,covered);
        const node=prev?.node || sprite(this,canvas,x,y,171,233,5+i);
        if(prev && (up!==prev.up || covered!==prev.covered)) {
          const texture=new cc.Texture2D();
          texture.initWithElement(canvas);texture.handleLoadedTexture();node.setTexture(texture);
        }
        node.scaleX=Math.min(171,step*2.6)/canvas.width;
        node.opacity=255;
        node.setLocalZOrder(5+i);node.stopAllActions();node.rotation=rel*3.5;
        if(anim==='deal' || (anim==='kitty' && !prev)) {
          node.setPosition(m,H-122);node.opacity=0;
          node.runAction(cc.sequence(cc.delayTime(anim==='deal'?i*.024:0),cc.spawn(cc.fadeIn(.12),cc.moveTo(.27,x,H-y).easing(cc.easeCubicActionOut()))));
        } else if(anim) node.runAction(cc.moveTo(.12,x,H-y).easing(cc.easeCubicActionOut()));
        else node.setPosition(x,H-y);
        this.cards.set(id,{node,x,y,up,index:i,covered});
      });
    },
    cardAt:function(p) {
      const ids=this.r.hands[0];
      for(let i=ids.length-1;i>=0;i--) {
        const item=this.cards.get(ids[i]);
        const pos=item.node.convertToNodeSpace(cc.p(p.x,H-p.y));
        if(pos.x>=12 && pos.x<228 && pos.y>14 && pos.y<325) return i;
      }
      return -1;
    },
    addButton:function(g,id,x,y,w,label,kind) {
      button(g,x,y,w,label,kind,this.gesture?.id===id);
      if(kind!=='off') this.hot.push({id,x,y,w,h:77});
    },
    drawHUD:function() {
      const r=this.r,w=this.widthGame,m=w/2,g=this.surface.getContext('2d');
      g.clearRect(0,0,w+2,H+2);
      this.hot=[];
      tray(g,m,r);
      ['reset',this.audio.muted?'mute':'sound','help'].forEach((id,i)=>{
        const x=w-54-i*76;
        circleButton(g,x,54,id);this.hot.push({id,x,y:54,w:64,h:64});
      });
      opponent(g,1,137,r);opponent(g,2,w-137,r);
      const width=m-283;
      action(g,r.actions[1],m*.5+103,344,width,!!r.last && r.owner===1);
      action(g,r.actions[2],m*1.5-103,344,width,!!r.last && r.owner===2);
      action(g,r.actions[0],m,469,Math.min(w-420,760),!!r.last && r.owner===0);
      if (this.counter) counter(g,m,r);
      const bid=r.phase==='bid';
      const mine=r.turn===0 && !this.auto;
      if (r.phase==='redeal') title(g,m,432,'无人叫分，重新发牌',36);
      else if(r.phase!=='over') {
        if (bid) {
          if(mine) {
            title(g,m,386,r.base?'请抢地主':'请叫分',56);
            for (let i=0;i<4;i++) this.addButton(g,'bid'+i,m+(i-1.5)*181,492,158,i?`${i} 分`:r.base?'不抢':'不叫',!i?'jade':i<=r.base?'off':i===3?'orange':'gold');
          } else {
            txt(g,`${names[r.turn]}正在${r.base?'抢地主':'叫分'}…`,m,399,29,pale,600,font,'center','#123e39',4);
          }
        } else if(mine) {
          let tip=this.note;
          if(!tip && this.selected.size) {
            const p=identify([...this.selected],r.last);
            tip = p ? (beats(p,r.last)?types[p.type]:'需要更大的牌'):'请选择有效牌型';
          }
          if (!tip) tip=r.last?'轮到你出牌':'请先出牌';
          txt(g,tip,m,423,28,gold,700,font,'center','#114338',3);
          const items = r.last ? [['pass','不出','jade'],['hint','提示','gold'],['play','出牌','orange']]
            : [['clear','重选','jade'],['hint','提示','gold'],['play','出牌','orange']];
          items.forEach(([id,label,kind],i)=>this.addButton(g,id,m+(i-1)*195,489,172,label,kind));
        } else if (!r.actions[0]) {
          txt(g,this.auto && !r.turn?'托管中…':`${names[r.turn]}正在出牌…`,m,477,28,pale,600,font,'center','#0b3935',3);
        }
      }
      avatar(g,0,73,848,38,r.turn===0 && !this.auto);
      txt(g,'我',157,859,26,pale,700);
      const role=r.phase==='play'||r.phase==='over';
      if(role) badge(g,223,859,r.landlord===0?'地主':'农民');
      const sx=role?300:211;
      coin(g,sx,858,1.03);txt(g,`积分 ${this.score}`,sx+26,860,23,gold,600,font,'left');
      local(g,m,861,1,()=>pair(g,()=>{
        path(g,'M67 0H142',null,'#ba985c',1.2);flower(g,80,0,6,'#f6bf8a');
      }));
      txt(g,`第 ${this.number} 局`,m,860,24,'#e8d3a0',500);
      for(const [id,x,label,on] of [['count',w-278,'记牌器',this.counter],['auto',w-100,this.auto?'取消托管':'托管',this.auto]]) {
        const size=id==='auto'?168:157;
        box(g,x-size/2,834,size,49,24,on?'#a85224':'#0c2b2d99',on?'#ffe190':'#b7975e',1.5);
        icon(g,id,x-(label.length-1)*11-23,859,.77,gold);txt(g,label,x+17,860,22,pale,600);
        this.hot.push({id,x,y:859,w:size,h:56});
      }
    },
    down:function(p) {
      this.audio.start();
      if(this.gesture) return false;
      if(this.r.phase==='over' && !this.modal) return false;
      const b=this.hot.find(item=>contains(item,p));
      if(b) {
        this.gesture=b;
        if(!this.modal) this.drawHUD();
        return true;
      }
      if(this.modal || this.auto || this.r.phase!=='play') return false;
      const start=this.cardAt(p);
      if(start<0) {
        if(this.selected.size) this.select([]);
        return false;
      }
      this.gesture={start,original:new Set(this.selected)};
      this.drag(p);return true;
    },
    drag:function(p) {
      const drag=this.gesture;
      if(!drag || drag.id) return;
      const end=this.cardAt(p);
      if(end<0 || drag.end===end) return;
      drag.end=end;
      const selection=new Set(drag.original),ids=this.r.hands[0];
      const adding=!selection.has(ids[drag.start]);
      for(let i=Math.min(end,drag.start);i<=Math.max(end,drag.start);i++) {
        if(adding) selection.add(ids[i]);else selection.delete(ids[i]);
      }
      this.select(selection);this.audio.effect(1);
    },
    up:function(p) {
      this.audio.start();
      const b=this.gesture;this.gesture=null;
      if(!b?.id) return;
      if(contains(b,p)) this.invoke(b.id);
      else if(!this.modal) this.drawHUD();
    },
    select:function(ids) {
      this.note='';this.selected=new Set(ids);this.layoutHand('select');this.drawHUD();
    },
    invoke:function(id) {
      const r=this.r;
      if (id==='close') {
        this.overlay.removeFromParent();this.overlay=null;this.modal=null;this.drawHUD();return;
      }
      if (id==='new') {
        this.number++;this.deal((r.first+1)%3);return;
      }
      if (id==='help'||id==='reset') {this.open(id);return;}
      if (id==='sound'||id==='mute') {this.audio.toggle();save('muted',this.audio.muted);}
      if (id==='count') this.counter=!this.counter;
      if (id==='auto') {this.auto=!this.auto;this.delay=.52;this.selected.clear();this.layoutHand('select');}
      this.audio.effect(4);
      if (!r.turn && !this.auto) {
        if (id.startsWith('bid')) {this.step(Number(id.at(-1)));return;}
        if (id==='pass') {this.step([]);return;}
        if (id==='clear') this.select([]);
        if (id==='hint') {
          const moves=options(r.hands[0],r.last);
          if(moves.length) this.select(moves[this.hintIndex++%moves.length].cards);
          else {this.select([]);this.note='没有能压过的牌，请点不出';}
        }
        if (id==='play') {
          if(!this.selected.size) this.note='请先选择手牌';
          else if(!this.step([...this.selected])) this.note='牌型不符或不够大';
          else return;
        }
      }
      this.drawHUD();
    },
    step:function(value) {
      const r=this.r, bidding=r.phase==='bid', seat=r.turn, base=r.base;
      if(!(bidding?r.bid(value):r.play(value))) return false;
      if(!seat || bidding) this.selected.clear();
      if(bidding) {
        this.audio.say(seat,(base?'raise':'bid')+value);
        if(r.phase==='play') {
          this.audio.effect(0);
          this.audio.say(r.landlord,'landlord');
        }
      } else if(value.length) {
        this.audio.effect(2);
        const {type,high}=r.actions[seat];
        this.audio.say(seat,['single','pair','triple'].includes(type) ? type+high : type);
      } else this.audio.say(seat,r.passes===1?'pass':'skip');
      this.note='';this.hintIndex=0;
      this.delay=r.phase==='redeal' ? 1.7 : bidding && r.phase==='play' ? 1.25 : this.auto ? .57 : .92;
      if(r.phase==='over') {
        this.auto=false;
        this.score+=r.scores[0];save('score',this.score);this.audio.effect(3);
        this.scheduleOnce(()=>this.open('over'),.74);
      }
      this.layoutHand(bidding?'kitty':'move');this.drawHUD();
      return true;
    },
    update:function(dt) {
      const r=this.r;
      if(this.modal || this.gesture || r.phase==='over' || (r.phase!=='redeal' && !this.auto && r.turn===0)) return;
      this.delay-=Math.min(dt,.15);
      if(this.delay>0 || this.audio.speaking) return;
      if(r.phase==='redeal') {
        const running=this.auto;
        this.deal((r.first+1)%3);this.auto=running;this.drawHUD();return;
      }
      this.step(r.phase==='bid'?r.autoBid():r.autoPlay());
    },
    open:function(which) {
      this.modal=which;this.hot=[];
      this.overlay?.removeFromParent();
      const r=this.r,w=this.widthGame,m=w/2;
      const layer=paint(w,H,g=>{
        box(g,0,0,w,H,0,'#00171dd1');
        const h=which==='reset'?365:which==='over'?596:688;
        const y=(H-h)/2, wide=which==='help'?880:744;
        shadow(g,24,0,8);
        box(g,m-wide/2,y,wide,h,35,grad(g,y,h,'#205c52','#103b3b','#0c3234'),'#754625',8);
        shadow(g,0);box(g,m-wide/2,y,wide,h,35,null,'#f5c67b',3);
        box(g,m-wide/2+10,y+10,wide-20,h-20,28,null,'#c3a66b',1.4);
        if(which!=='over') {
          circleButton(g,m+wide/2-22,y+23,'close');
          this.hot.push({id:'close',x:m+wide/2-22,y:y+23,w:70,h:70});
        }
        if(which==='help') {
          title(g,m,y+70,'玩法说明');
          const lines=[['叫分','每人 17 张，留 3 张底牌。加分抢地主，也可放弃。'],
            ['','最高分者为地主，获得底牌并先出。全不叫则重发。'],
            ['牌序','大王 ＞ 小王 ＞ 2 ＞ A ＞ K … ＞ 4 ＞ 3，不比花色。'],
            ['牌型','单张、对子、三张、三带一、三带一对、四带二或两对。'],
            ['','顺子至少 5 张，连对至少 3 对，飞机至少 2 组连续三张。'],
            ['','连续牌不含 2 和王。飞机可不带，或每组带一张或一对。'],
            ['压牌','同牌型、同长度比点数；炸弹压普通牌，王炸最大。'],
            ['','两家不出后，上一次出牌的人可以重新领出任意牌型。'],
            ['计分','一人出完，同阵营获胜。底分乘倍数，地主承担双份。'],
            ['','炸弹、王炸、春天或反春天，每次使倍数翻倍。'],
            ['操作','点按或滑选手牌；重复点提示可切换方案。']];
          lines.forEach(([a,b],i)=>{
            txt(g,a,m-375,y+139+i*40,23,gold,700);
            txt(g,b,m-310,y+139+i*40,22,pale,500,font,'left');
          });
          this.addButton(g,'close',m,y+h-75,208,'知道了','gold');
        } else if(which==='reset') {
          title(g,m,y+78,'重新发牌',48);
          txt(g,'结束当前牌局？本局不计分。',m,y+167,27,pale);
          this.addButton(g,'close',m-115,y+269,199,'继续游戏','jade');
          this.addButton(g,'new',m+115,y+269,199,'重新发牌','gold');
        } else {
          title(g,m,y+75,r.scores[0]>0?'胜利':'惜败',72);
          const win=r.turn===r.landlord?'地主':'农民';
          const spring=r.spring?(win==='地主'?' · 春天':' · 反春天'):'';
          txt(g,`${win}获胜${spring}   /   底分 ${r.base}   ×   ${r.multiplier} 倍`,m,y+141,24,gold,600);
          for (let i=0;i<3;i++) {
            const cy=y+223+i*92;
            box(g,m-303,cy-39,606,78,20,i?'#0a252888':'#47786488','#edc37542');
            avatar(g,i,m-251,cy,26,false);
            txt(g,names[i],m-164,cy,25,pale);
            badge(g,m-54,cy,i===r.landlord?'地主':'农民');
            txt(g,`余 ${r.hands[i].length} 张`,m+70,cy,21,'#b4d1bb',500);
            txt(g,(r.scores[i]>0?'+':'')+r.scores[i],m+248,cy,33,r.scores[i]>0?gold:'#9bd6d1',700,font,'right');
          }
          this.addButton(g,'new',m,y+509,236,'再来一局','gold');
        }
      },1.25);
      this.overlay=sprite(this,layer,m,H/2,w,H,90);
      this.overlay.opacity=0;this.overlay.runAction(cc.fadeIn(.13));
    }
  });

  async function run() {
    await Art.load();
    cc.game.run({id:'gameCanvas',renderMode:1,debugMode:1,showFPS:false,frameRate:60,modules:['core','actions']},()=>{
      cc.view.enableAutoFullScreen(false);
      // Desktop-mode tablets may have touch input but no mobile user-agent token.
      if (navigator.maxTouchPoints && matchMedia('(pointer: coarse)').matches) cc.sys.isMobile=true;
      cc.view.setOrientation(cc.ORIENTATION_LANDSCAPE);
      let table;
      function fit() {
        const a=innerWidth,b=innerHeight;
        const ratio=cc.sys.isMobile?Math.max(a,b)/Math.min(a,b):a/b;
        const w=Math.max(1320,Math.min(2100,Math.round(ratio*H)));
        cc.view.setDesignResolutionSize(w,H,ratio<1.3?cc.ResolutionPolicy.SHOW_ALL:cc.ResolutionPolicy.EXACT_FIT);
        table?.resize(w);
      }
      fit();
      const scene=new cc.Scene();
      table=new Table();scene.addChild(table);cc.director.runScene(scene);
      window.addEventListener('resize',()=>requestAnimationFrame(fit));
      document.getElementById('loading').remove();
    });
  }
  run().catch(error=>{
    document.querySelector('#loading small').textContent='资源载入失败，请检查 assets 文件夹并刷新';
    console.error(error);
  });
})();
