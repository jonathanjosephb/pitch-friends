/* Mode 51: Blue's Magical Bakery — choose and toss fruit toppings to living baked treats. */
(function () {
  "use strict";
  const VERSION = "v9m";
  const NOTES = ["C4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","A4","As4","B4"];
  const LABELS = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
  const COLORS = ["#ff5d73","#ff8a4c","#ffb52e","#f5d742","#a6df55","#45d6a0","#32c8e8","#5b9dff","#8b7cff","#c66cf0","#f56bc1","#ff6f91"];
  const SPRINKLES = ["#ff4f70","#ffb52e","#fff3a6","#69e58c","#43d5ff","#a77cff","#ffffff"];
  const VOICE_KEYS = [];
  for (let i=1;i<=12;i++) VOICE_KEYS.push("s"+i+"_intro","s"+i+"_prompt","s"+i+"_joy");
  VOICE_KEYS.push("nudge","finale","again");
  const FRUITS = {
    strawberry: '<svg viewBox="0 0 100 100"><defs><radialGradient id="mb-st" cx="35%" cy="35%"><stop offset="0" stop-color="#ff8b83"/><stop offset=".45" stop-color="#f43d50"/><stop offset="1" stop-color="#b91536"/></radialGradient></defs><path d="M50 91C30 80 12 57 16 37c3-17 22-18 34-9 13-10 32-8 35 9 4 21-15 44-35 54z" fill="url(#mb-st)" stroke="#a81232" stroke-width="2"/><g fill="#ffe5a0"><ellipse cx="34" cy="43" rx="2.5" ry="4"/><ellipse cx="51" cy="40" rx="2.5" ry="4"/><ellipse cx="67" cy="44" rx="2.5" ry="4"/><ellipse cx="28" cy="57" rx="2.5" ry="4"/><ellipse cx="43" cy="56" rx="2.5" ry="4"/><ellipse cx="60" cy="57" rx="2.5" ry="4"/><ellipse cx="73" cy="55" rx="2" ry="3.5"/><ellipse cx="37" cy="70" rx="2.5" ry="4"/><ellipse cx="53" cy="71" rx="2.5" ry="4"/><ellipse cx="65" cy="68" rx="2" ry="3.5"/><ellipse cx="49" cy="83" rx="2" ry="3"/></g><path d="M50 32 29 18l4 15-17 1 20 10 14-7 15 8 18-13-18-1 8-13z" fill="#55b94d" stroke="#318c39" stroke-width="2" stroke-linejoin="round"/><path d="M50 29c0-12 4-17 10-20" fill="none" stroke="#3e9d3e" stroke-width="6" stroke-linecap="round"/></svg>',
    blueberry: '<svg viewBox="0 0 100 100"><defs><radialGradient id="mb-bl" cx="32%" cy="28%"><stop offset="0" stop-color="#b5c5ff"/><stop offset=".35" stop-color="#6479e8"/><stop offset=".75" stop-color="#3d49b8"/><stop offset="1" stop-color="#292b83"/></radialGradient></defs><circle cx="34" cy="61" r="27" fill="url(#mb-bl)"/><circle cx="68" cy="63" r="25" fill="url(#mb-bl)"/><circle cx="51" cy="35" r="28" fill="url(#mb-bl)"/><g fill="#30327f"><path d="m51 25 4 8 9-1-5 7 5 7-9-2-4 8-4-8-9 2 5-7-5-7 9 1z"/><path d="m30 54 3 6 7-1-4 6 4 6-7-1-3 6-3-6-7 1 4-6-4-6 7 1z"/><path d="m69 56 3 6 7-1-4 6 4 6-7-1-3 6-3-6-7 1 4-6-4-6 7 1z"/></g><ellipse cx="39" cy="20" rx="8" ry="4" transform="rotate(-35 39 20)" fill="#fff" opacity=".65"/></svg>',
    cherry: '<svg viewBox="0 0 100 100"><defs><radialGradient id="mb-ch" cx="32%" cy="30%"><stop offset="0" stop-color="#ff8c8c"/><stop offset=".4" stop-color="#ed2946"/><stop offset="1" stop-color="#a60e32"/></radialGradient></defs><path d="M32 53C39 32 49 20 65 13M69 55C66 37 65 24 65 13" fill="none" stroke="#4e8e32" stroke-width="6" stroke-linecap="round"/><path d="M64 17c12-15 26-10 29-6-8 14-19 16-29 6z" fill="#65c451" stroke="#3d963c" stroke-width="2"/><circle cx="30" cy="66" r="24" fill="url(#mb-ch)"/><circle cx="70" cy="68" r="24" fill="url(#mb-ch)"/><ellipse cx="22" cy="57" rx="6" ry="9" transform="rotate(35 22 57)" fill="#fff" opacity=".7"/><ellipse cx="62" cy="59" rx="6" ry="9" transform="rotate(35 62 59)" fill="#fff" opacity=".7"/></svg>',
    banana: '<svg viewBox="0 0 100 100"><defs><linearGradient id="mb-ba" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff59c"/><stop offset=".5" stop-color="#ffda3d"/><stop offset="1" stop-color="#f0a91d"/></linearGradient></defs><path d="M15 25c-3 39 20 64 51 61 15-2 25-12 27-23-19 13-39 10-51-3C32 49 27 34 25 20z" fill="url(#mb-ba)" stroke="#d89518" stroke-width="3" stroke-linejoin="round"/><path d="M24 39c5 27 25 40 48 35" fill="none" stroke="#fff8bd" stroke-width="5" stroke-linecap="round"/><path d="m16 26-2-12 11-2 2 10" fill="#8b6a32"/><path d="m88 65 7-6 3 5-8 9" fill="#8b6a32"/></svg>',
    raspberry: '<svg viewBox="0 0 100 100"><path d="M50 29 29 16l3 16-16 1 20 12h29l20-13-17-1 4-15z" fill="#55b94d"/><g fill="#e83d78" stroke="#c52b62" stroke-width="2"><circle cx="30" cy="43" r="13"/><circle cx="50" cy="39" r="13"/><circle cx="70" cy="43" r="13"/><circle cx="23" cy="60" r="13"/><circle cx="41" cy="57" r="13"/><circle cx="60" cy="57" r="13"/><circle cx="77" cy="60" r="12"/><circle cx="33" cy="75" r="13"/><circle cx="51" cy="73" r="13"/><circle cx="68" cy="75" r="12"/><circle cx="50" cy="86" r="11"/></g><g fill="#ff9bbd" opacity=".8"><circle cx="27" cy="39" r="3.5"/><circle cx="47" cy="35" r="3.5"/><circle cx="67" cy="39" r="3.5"/><circle cx="20" cy="56" r="3"/><circle cx="38" cy="53" r="3.5"/><circle cx="57" cy="53" r="3.5"/><circle cx="30" cy="71" r="3"/><circle cx="48" cy="69" r="3.5"/><circle cx="65" cy="71" r="3"/></g></svg>'
  };
  // Give every inline SVG unique gradient ids so hidden copies cannot break rendering.
  let svgCounter=0;
  function fruitSVG(name) {
    const n=++svgCounter;
    return FRUITS[name].replace(/mb-(st|bl|ch|ba)/g, "mb-$1-"+n);
  }
  const CANCEL = {cancelled:true};

  function create(root, opts) {
    const scenes=opts.scenes;
    const stage=document.createElement("div");
    stage.className="mb-stage";
    stage.innerHTML =
      '<div class="mb-layers"></div>'+
      '<canvas class="mb-fx" aria-hidden="true"></canvas>'+
      '<div class="mb-pill"><span class="mb-note">C</span><span class="mb-title"></span></div>'+
      '<button type="button" class="mb-skip" aria-label="Skip to next scene">⏭</button>'+
      '<div class="mb-caption" aria-live="polite"></div>'+
      '<div class="mb-choices" hidden><div class="mb-choice" data-choice="0" role="button" aria-label="Toss topping"></div><div class="mb-choice" data-choice="1" role="button" aria-label="Toss topping"></div></div>'+
      '<div class="mb-landed" hidden></div>'+
      '<div class="mb-tray" aria-label="Toppings delivered"></div>'+
      '<div class="mb-end" hidden><div class="mb-end-title">Yummy party!</div><button type="button" class="mb-replay">↻ Bake Again</button></div>';
    root.prepend(stage);
    const q=s=>stage.querySelector(s);
    const layers=q(".mb-layers"), canvas=q(".mb-fx"), ctx=canvas.getContext("2d");
    const pill=q(".mb-pill"), noteEl=q(".mb-note"), titleEl=q(".mb-title");
    const caption=q(".mb-caption"), choices=q(".mb-choices"), landed=q(".mb-landed");
    const tray=q(".mb-tray"), end=q(".mb-end"), replay=q(".mb-replay"), skipBtn=q(".mb-skip");
    const choiceEls=[...choices.querySelectorAll(".mb-choice")];

    let active=false, gen=0, visual=0, idx=0, phase="idle";
    let displayed=null, allLayers=[], log=[], currentAudio=null;
    let compressor=null, busCtx=null, width=1, height=1, dpr=1, raf=0, watchdog=0;
    let particles=[], flights=[], delivered=[], selected=null;
    let pendingTap=0, lastTap=null, drag=null, endAt=0, ambientTick=0;
    let queued=null;

    tray.innerHTML=NOTES.map((_,i)=>'<span class="mb-slot" data-i="'+i+'">'+LABELS[i]+'</span>').join("");

    function alive(g){return active && g===gen;}
    function check(g){if(!alive(g)) throw CANCEL;}
    function wait(ms,g){
      return new Promise((resolve,reject)=>{
        setTimeout(()=>{ if(alive(g)) resolve(); else reject(CANCEL); },ms);
      });
    }
    function audio(){
      const ac=opts.context();
      if(ac && (ac.state==="suspended" || ac.state==="interrupted")){
        const p=ac.resume(); if(p&&p.catch)p.catch(()=>{});
      }
      if(ac && busCtx!==ac){
        compressor=ac.createDynamicsCompressor();
        compressor.threshold.value=-16; compressor.knee.value=12; compressor.ratio.value=6;
        compressor.attack.value=.003; compressor.release.value=.25;
        compressor.connect(opts.output());
        busCtx=ac;
      }
      return ac;
    }
    async function sound(kind,i,key,g){
      check(g);
      const ac=audio();
      const buffer=kind==="note" ? opts.note(NOTES[i]) : opts.voice(key);
      if(!ac || !buffer) throw new Error("Missing bakery audio: "+(key||NOTES[i]));
      await new Promise((resolve,reject)=>{
        const src=ac.createBufferSource(), gain=ac.createGain();
        src.buffer=buffer;
        gain.gain.value=kind==="note" ? .82 : .94;
        src.connect(gain); gain.connect(compressor);
        const entry={kind,scene:i,note:LABELS[i],id:kind==="note"?NOTES[i]:key,phase,start:performance.now(),duration:buffer.duration,end:null,cut:false,compressed:true};
        log.push(entry);
        const v={src,gain,entry,done:false,finish:null};
        v.finish=(cut)=>{
          if(v.done)return;
          v.done=true; entry.end=performance.now(); entry.cut=!!cut;
          if(currentAudio===v)currentAudio=null;
          try{src.disconnect();gain.disconnect();}catch(e){}
          if(cut)reject(CANCEL); else resolve();
        };
        currentAudio=v;
        src.onended=()=>v.finish(false);
        src.start();
      });
      await wait(250,g);
    }
    function stopAudio(){
      if(!currentAudio)return;
      const v=currentAudio;
      v.src.onended=null;
      try{v.src.stop();}catch(e){}
      v.finish(true);
    }
    function say(key,text,g,i=idx){
      caption.textContent=text||"";
      caption.classList.toggle("is-visible",!!text);
      return sound("narration",i,key,g).then(()=>{
        if(alive(g))caption.classList.remove("is-visible");
      });
    }
    async function note(i,g){
      pill.classList.add("is-singing");
      setHeader(i);
      try{await sound("note",i,null,g);}
      finally{if(alive(g))pill.classList.remove("is-singing");}
    }
    function setHeader(i){
      noteEl.textContent=LABELS[i];
      titleEl.textContent=phase==="finale" ? "Bakery Party Finale" : scenes[i].title;
      pill.style.setProperty("--mb-color",COLORS[i]);
      [...tray.children].forEach((el,j)=>el.classList.toggle("is-current",j===i));
    }
    function updateTray(){
      [...tray.children].forEach((el,j)=>{
        const f=delivered[j];
        el.classList.toggle("is-filled",!!f);
        el.innerHTML=f ? fruitSVG(f) : LABELS[j];
      });
    }

    function tryPlay(l){
      if(!active || !l || l.disposed)return;
      const v=l.video;
      v.muted=true; v.defaultMuted=true;
      try{
        const p=v.play();
        if(p&&p.catch)p.catch(()=>{});
      }catch(e){}
    }
    function release(l){
      if(!l || l.disposed)return;
      l.disposed=true;
      try{l.video.pause();l.video.removeAttribute("src");l.video.load();}catch(e){}
      l.wrap.remove();
      allLayers=allLayers.filter(x=>x!==l);
    }
    function makeLayer(i){
      const wrap=document.createElement("div");
      wrap.className="mb-layer";
      wrap.dataset.scene=String(i+1);
      const ambient=document.createElement("canvas");
      ambient.className="mb-ambient"; ambient.width=96; ambient.height=170;
      const film=document.createElement("div"); film.className="mb-film";
      const v=document.createElement("video");
      v.className="mb-video";
      v.muted=true; v.defaultMuted=true; v.autoplay=true; v.loop=true; v.playsInline=true;
      v.controls=false; v.disablePictureInPicture=true; v.preload="auto";
      ["autoplay","muted","loop","playsinline","webkit-playsinline"].forEach(a=>v.setAttribute(a,""));
      v.dataset.scene=String(i+1);
      film.appendChild(v); wrap.appendChild(ambient); wrap.appendChild(film);
      layers.appendChild(wrap);
      const l={wrap,ambient,actx:ambient.getContext("2d"),video:v,index:i,disposed:false,frame:false};
      allLayers.push(l);
      ["loadedmetadata","loadeddata","canplay","canplaythrough"].forEach(ev=>v.addEventListener(ev,()=>{
        if(!l.disposed && v.paused)tryPlay(l);
      }));
      v.addEventListener("pause",()=>{
        if(active&&!l.disposed&&!document.hidden)setTimeout(()=>{if(!l.disposed&&v.paused)tryPlay(l);},100);
      });
      v.src="video/magicalbakery/s"+(i+1)+".mp4?v="+VERSION;
      v.load();
      tryPlay(l);
      return l;
    }
    function showScene(i,g){
      const my=++visual;
      // Keep the last fully visible scene underneath until the new video is moving.
      allLayers.slice().forEach(l=>{if(l!==displayed)release(l);});
      const prev=displayed;
      const l=makeLayer(i);
      l.wrap.style.zIndex="3";
      if(prev)prev.wrap.style.zIndex="2";
      return new Promise((resolve,reject)=>{
        let done=false;
        const v=l.video;
        function poll(){
          if(done)return;
          if(!alive(g)||my!==visual||l.disposed){done=true;reject(CANCEL);return;}
          if(v.readyState>=3 && !v.paused && v.currentTime>0 && v.videoWidth>0){
            done=true;
            l.frame=true;
            v.classList.add("is-ready");
            drawAmbient(l);
            void l.wrap.offsetWidth;
            l.wrap.classList.add("is-visible");
            displayed=l;
            setTimeout(()=>{
              if(prev && prev!==displayed)release(prev);
            },600);
            if(i<11){
              // Warm the browser cache for the next clip without creating another decoder.
              const next="video/magicalbakery/s"+(i+2)+".mp4?v="+VERSION;
              preload(next);
            }
            resolve();
            return;
          }
          setTimeout(poll,50);
        }
        poll();
      });
    }
    const preloaded=new Set();
    function preload(url){
      if(preloaded.has(url))return;
      preloaded.add(url);
      // Only a lightweight image prefetch; video itself loads when the scene starts.
      const im=new Image();
      im.src=url.replace(".mp4",".jpg");
    }

    function resize(){
      const r=root.getBoundingClientRect();
      width=Math.max(1,r.width||innerWidth); height=Math.max(1,r.height||innerHeight);
      dpr=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      positionLanded();
    }
    function target(i=idx){
      const s=scenes[i];
      let fw=width, fh=height, left=0, top=0;
      const aspect=9/16;
      if(width>height){
        fw=height*aspect; left=(width-fw)/2;
      }else if(width/height>aspect){
        fh=width/aspect; top=(height-fh)/2;
      }else{
        fw=height*aspect; left=(width-fw)/2;
      }
      return {x:left+fw*(s.x||.7),y:top+fh*(s.y||.34)};
    }
    function positionLanded(){
      if(!landed.hidden){
        const t=target();
        landed.style.left=t.x+"px"; landed.style.top=t.y+"px";
      }
    }
    function burst(x,y,count=28){
      for(let j=0;j<count;j++){
        const a=Math.random()*Math.PI*2, sp=90+Math.random()*230;
        particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-100,age:0,life:.7+Math.random()*.7,
          color:SPRINKLES[j%SPRINKLES.length],rot:Math.random()*6,size:4+Math.random()*5});
      }
    }
    function drawAmbient(l){
      if(!l||l.disposed||l.video.readyState<2||width<=height)return;
      try{l.actx.drawImage(l.video,0,0,96,170);}catch(e){}
    }
    let last=performance.now();
    function tick(now){
      if(!active)return;
      const dt=Math.min(.05,Math.max(0,(now-last)/1000)); last=now;
      ctx.clearRect(0,0,width,height);
      flights=flights.filter(f=>{
        const t=Math.min(1,(now-f.start)/f.duration);
        const e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
        const dest=target(f.i);
        const x=f.x+(dest.x-f.x)*e;
        const y=f.y+(dest.y-f.y)*e-Math.sin(Math.PI*t)*Math.min(130,height*.16);
        f.el.style.left=x+"px"; f.el.style.top=y+"px";
        f.el.style.transform="translate(-50%,-50%) rotate("+(360*e)+"deg) scale("+(1-.3*e)+")";
        if(Math.random()<.8)particles.push({x,y,vx:(Math.random()-.5)*40,vy:30,age:0,life:.45,color:SPRINKLES[Math.floor(Math.random()*SPRINKLES.length)],rot:0,size:4});
        if(t>=1){f.el.remove();f.resolve();return false;}
        return true;
      });
      particles=particles.filter(p=>{
        p.age+=dt;
        if(p.age>=p.life)return false;
        p.vy+=330*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=dt*5;
        ctx.save();ctx.globalAlpha=Math.max(0,1-p.age/p.life);
        ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.color;
        ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(-p.size/2,-p.size,p.size,p.size*2,p.size/2);
        else ctx.rect(-p.size/2,-p.size,p.size,p.size*2);
        ctx.fill();ctx.restore();return true;
      });
      if(++ambientTick%3===0)allLayers.forEach(l=>{if(l.frame)drawAmbient(l);});
      raf=requestAnimationFrame(tick);
    }

    function clearTransient(){
      clearTimeout(pendingTap);pendingTap=0;
      flights.forEach(f=>f.el.remove());flights=[];
      if(drag&&drag.el){drag.el.classList.remove("is-dragging");drag.el.style.transform="";}
      drag=null;queued=null;
      choices.hidden=true;landed.hidden=true;
      choiceEls.forEach(el=>{el.classList.remove("is-dragging");el.style.transform="";el.style.visibility="";});
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      particles=[];
    }
    function begin(){
      gen++;
      stopAudio();
      clearTransient();
      end.hidden=true;
      return gen;
    }
    function run(p){
      p.catch(err=>{if(err!==CANCEL)console.error(err);});
    }
    function choiceNames(i){
      const a=scenes[i].topping;
      const order=["strawberry","blueberry","cherry","banana","raspberry"];
      const b=order[(order.indexOf(a)+1+i%4)%order.length];
      return [a,b===a?order[(order.indexOf(a)+1)%order.length]:b];
    }
    function center(el){
      const r=el.getBoundingClientRect(), s=root.getBoundingClientRect();
      return {x:r.left-s.left+r.width/2,y:r.top-s.top+r.height/2};
    }

    async function enter(i){
      const g=begin();
      idx=i;phase="loading";selected=null;
      setHeader(i);
      await showScene(i,g);check(g);
      phase="intro";
      await say("s"+(i+1)+"_intro",scenes[i].intro,g);
      check(g);
      await note(i,g);check(g);
      phase="prompt";
      const names=choiceNames(i);
      choiceEls.forEach((el,j)=>{
        el.innerHTML='<span class="mb-fruit">'+fruitSVG(names[j])+'</span><span class="mb-arrow" aria-hidden="true">↑</span>';
        el.dataset.fruit=names[j];
        el.setAttribute("aria-label","Toss "+names[j]+" to Blue's friend");
      });
      choices.hidden=false;
      await say("s"+(i+1)+"_prompt",scenes[i].prompt,g);check(g);
      phase="waiting";
      if(queued){const item=queued;queued=null;run(deliver(item));return;}
      // Gentle reminder if the toddler needs an invitation; never advance without them.
      let idle=0;
      while(alive(g)&&phase==="waiting"){
        await wait(500,g);
        if(phase!=="waiting")return;
        if(drag){idle=0;continue;}
        idle+=500;
        if(idle>=12000){
          idle=0;
          phase="prompt";
          await say("nudge","Toss a fruity topping up to Blue's friend!",g);
          check(g);
          phase="waiting";
          if(queued){const item=queued;queued=null;run(deliver(item));return;}
        }
      }
    }

    async function deliver(item){
      if(!active)return;
      if(phase==="prompt"){if(!queued)queued=item;return;}
      if(phase!=="waiting")return;
      const g=gen,i=idx;
      phase="payoff";
      selected=item.fruit;
      // Stop any idle reminder only if none is playing; reminders and waiting share sequencing below.
      choices.hidden=true;
      const el=document.createElement("div");
      el.className="mb-flying";el.innerHTML=fruitSVG(item.fruit);
      el.style.left=item.x+"px";el.style.top=item.y+"px";
      stage.appendChild(el);
      await new Promise(resolve=>{
        flights.push({el,x:item.x,y:item.y,i,start:performance.now(),duration:750,resolve});
      });
      check(g);
      const t=target(i);
      landed.innerHTML=fruitSVG(item.fruit);
      landed.hidden=false;positionLanded();
      burst(t.x,t.y,38);
      delivered[i]=item.fruit;updateTray();
      await note(i,g);check(g);
      await say("s"+(i+1)+"_joy","This is "+LABELS[i]+"!",g);check(g);
      await wait(450,g);check(g);
      if(i<11)run(enter(i+1)); else run(finale());
    }

    async function finale(){
      const g=begin();
      idx=11;phase="finale";
      setHeader(11);
      if(!displayed || displayed.index!==11 || allLayers.some(l=>l!==displayed)){
        await showScene(11,g);check(g);
      }
      await say("finale","Wonderful! Let's hear all our bakery notes!",g);check(g);
      for(let i=0;i<12;i++){
        check(g);
        const f=delivered[i]||scenes[i].topping;
        const t=target(11);
        landed.innerHTML=fruitSVG(f);landed.hidden=false;positionLanded();
        landed.classList.remove("is-pop");void landed.offsetWidth;landed.classList.add("is-pop");
        burst(width*(.25+Math.random()*.5),height*(.2+Math.random()*.35),16);
        await note(i,g);
      }
      check(g);
      await say("again","What a delicious bakery party! Tap to bake with Blue again!",g);check(g);
      showEnd();
    }
    function showEnd(){
      phase="ended";endAt=performance.now();
      choices.hidden=true;landed.hidden=true;caption.classList.remove("is-visible");
      end.hidden=false;
    }
    function skipAhead(x,y){
      if(!active||phase==="ended")return;
      if(typeof x==="number")burst(x,y,12);
      if(phase==="finale"){
        begin();
        if(!displayed||displayed.index!==11){
          const g=gen;
          run(showScene(11,g).then(()=>{if(alive(g))showEnd();}));
        }else{
          allLayers.slice().forEach(l=>{if(l!==displayed)release(l);});
          showEnd();
        }
      }else if(idx<11)run(enter(idx+1));
      else run(finale());
    }

    function point(e){
      const r=root.getBoundingClientRect();
      return {x:e.clientX-r.left,y:e.clientY-r.top};
    }
    function itemFrom(choice,p){
      const j=choice==null?0:choice;
      const names=choiceNames(idx);
      const c=choiceEls[j];
      const origin=!choices.hidden?center(c):(p||{x:width/2,y:height*.8});
      return {fruit:names[j],x:origin.x,y:origin.y};
    }
    stage.addEventListener("pointerdown",e=>{
      if(!active||e.isPrimary===false)return;
      if(e.target.closest(".mb-skip,.mb-replay,.cards-exit"))return;
      if(e.pointerType==="mouse"&&e.button!==0)return;
      const p=point(e);
      const c=e.target.closest(".mb-choice");
      drag={id:e.pointerId,x:p.x,y:p.y,startX:p.x,startY:p.y,el:c,moved:false,
        choice:c?Number(c.dataset.choice):null};
      try{stage.setPointerCapture(e.pointerId);}catch(err){}
      if(displayed&&displayed.video.paused)tryPlay(displayed);
    });
    stage.addEventListener("pointermove",e=>{
      if(!active||!drag||e.pointerId!==drag.id)return;
      const p=point(e);drag.x=p.x;drag.y=p.y;
      const dx=p.x-drag.startX,dy=p.y-drag.startY;
      if(Math.hypot(dx,dy)>14)drag.moved=true;
      if(drag.moved&&drag.el&&(phase==="waiting"||phase==="prompt")){
        drag.el.classList.add("is-dragging");
        drag.el.style.transform="translate("+dx+"px,"+dy+"px) scale(1.12)";
        if(particles.length<160)particles.push({x:p.x,y:p.y,vx:0,vy:40,age:0,life:.5,color:SPRINKLES[Math.floor(Math.random()*SPRINKLES.length)],rot:0,size:4});
      }
    });
    stage.addEventListener("pointerup",e=>{
      if(!active||!drag||e.pointerId!==drag.id)return;
      const d=drag;drag=null;
      const p=point(e);
      if(d.el){d.el.classList.remove("is-dragging");d.el.style.transform="";}
      if(d.moved){
        lastTap=null;clearTimeout(pendingTap);pendingTap=0;
        if(phase==="waiting"||phase==="prompt"){
          const upward=d.startY-p.y;
          if(d.el || upward>30){
            const item=itemFrom(d.choice,p);
            item.x=p.x;item.y=p.y;
            run(deliver(item));
          }
        }
        return;
      }
      const now=performance.now();
      if(lastTap && now-lastTap.time<=340 && Math.hypot(p.x-lastTap.x,p.y-lastTap.y)<65){
        clearTimeout(pendingTap);pendingTap=0;lastTap=null;
        skipAhead(p.x,p.y);
        return;
      }
      lastTap={time:now,x:p.x,y:p.y};
      const g=gen;
      const item=itemFrom(d.choice,p);
      pendingTap=setTimeout(()=>{
        pendingTap=0;
        if(!alive(g))return;
        if(phase==="waiting"||phase==="prompt")run(deliver(item));
        else if(phase!=="ended")burst(p.x,p.y,10);
      },340);
    });
    function cancelDrag(e){
      if(!drag||(e&&e.pointerId!==drag.id))return;
      if(drag.el){drag.el.classList.remove("is-dragging");drag.el.style.transform="";}
      drag=null;
    }
    stage.addEventListener("pointercancel",cancelDrag);
    stage.addEventListener("touchmove",e=>{if(e.cancelable)e.preventDefault();},{passive:false});
    stage.addEventListener("dblclick",e=>e.preventDefault());
    stage.addEventListener("contextmenu",e=>e.preventDefault());
    skipBtn.addEventListener("click",e=>{e.stopPropagation();lastTap=null;skipAhead();});
    replay.addEventListener("click",e=>{
      e.stopPropagation();
      if(!active||phase!=="ended"||performance.now()-endAt<500)return;
      start();
    });

    function start(){
      stop();
      active=true;delivered=[];log=[];lastTap=null;
      updateTray();resize();
      last=performance.now();
      raf=requestAnimationFrame(tick);
      watchdog=setInterval(()=>{
        if(!active)return;
        allLayers.forEach(l=>{if(!l.disposed&&l.video.paused&&!document.hidden)tryPlay(l);});
      },500);
      run(enter(0));
    }
    function stop(){
      active=false;gen++;visual++;
      stopAudio();clearTransient();
      cancelAnimationFrame(raf);clearInterval(watchdog);
      allLayers.slice().forEach(release);
      displayed=null;phase="idle";lastTap=null;
      ctx.clearRect(0,0,width,height);
    }
    function onKey(key){
      if(!active)return;
      if(key==="ArrowRight")skipAhead();
      else if(key===" "){
        if(phase==="waiting"||phase==="prompt")run(deliver(itemFrom(0)));
        else if(phase==="ended")start();
      }
    }
    window.addEventListener("resize",()=>{if(active)resize();});
    document.addEventListener("visibilitychange",()=>{if(active&&!document.hidden)allLayers.forEach(tryPlay);});
    return {
      start,stop,resize,onKey,skipAhead,
      state:()=>({active,scene:idx,phase,delivered:delivered.slice(),selected,
        video:displayed?{scene:displayed.index,readyState:displayed.video.readyState,currentTime:displayed.video.currentTime,paused:displayed.video.paused,src:displayed.video.currentSrc}:null}),
      log:()=>log.map(x=>({...x}))
    };
  }
  window.MagicalBakery={create,NOTES,VOICE_KEYS};
})();
