// Keep speech on a single Web Audio channel so quick plays never talk over each other.
class TableAudio {
  constructor(muted) {
    this.muted=muted;
    this.queue=[];
    this.music=new Audio('assets/Audio/clouds.mp3');
    this.music.loop=true;
    this.music.volume=.56;
    this.effects=['card-fan-1','card-slide-2','card-place-2','chips-stack-1','chip-lay-2']
      .map(file=>new Audio(`assets/Audio/${file}.ogg`));
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden) this.pause();
      else if(this.started) this.start();
    });
  }
  // Called inside a real touch/click, including touchend on mobile Safari.
  start() {
    if(this.muted || document.hidden) return;
    this.started=true;
    if(this.music.paused) this.music.play().catch(()=>{});
    const Context=window.AudioContext || window.webkitAudioContext;
    if(!this.ctx && Context) this.ctx=new Context();
    if(this.ctx && this.ctx.state!=='running') this.ctx.resume().catch(()=>{});
  }
  pause() {
    this.music.pause();
    for(const clip of this.effects) clip.pause();
    this.clearSpeech();
  }
  toggle() {
    this.muted=!this.muted;
    if(this.muted) this.pause(); else this.start();
  }
  effect(i) {
    if(this.muted || document.hidden) return;
    const clip=this.effects[i];
    clip.volume=.35;clip.currentTime=0;clip.play().catch(()=>{});
  }
  clearSpeech() {
    this.queue.length=0;
    this.voice?.stop();this.voice=null;
    this.music.volume=.56;
  }
  get speaking() {
    return this.queue.length>0 && this.ctx?.state==='running';
  }
  say(seat,key) {
    if(this.muted || document.hidden || !this.ctx) return;
    this.queue.push({seat,key});
    if(this.queue.length===1) this.next();
  }
  async next() {
    const item=this.queue[0];
    this.music.volume=item?.key ? .19 : .56;
    if(!item) return;
    const done=()=>{
      if(this.queue[0]!==item) return; // muted or redealt while decoding/playing
      this.voice=null;this.queue.shift();this.next();
    };
    try {
      const bytes=Uint8Array.from(atob(Calls[item.key][item.seat]),ch=>ch.charCodeAt(0));
      const buffer=await this.ctx.decodeAudioData(bytes.buffer);
      if(this.queue[0]!==item) return;
      const source=this.ctx.createBufferSource();
      source.buffer=buffer;
      source.connect(this.ctx.destination);
      source.onended=done;
      this.voice=source;source.start();
    } catch {done();}
  }
}
