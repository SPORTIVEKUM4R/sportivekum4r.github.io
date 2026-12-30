// A visual simulation. All content and links remain in the original document.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !window.IntersectionObserver) return;
  const style = document.createElement('style');
  style.textContent = `
    .sw-layer{position:fixed;inset:0;overflow:hidden;z-index:60;pointer-events:none;text-shadow:none}
    .sw-pointer,.sw-edge{position:absolute;top:0;left:0;color:var(--accent);will-change:transform}
    .sw-pointer{filter:drop-shadow(0 2px 4px #0006);z-index:1}
    .sw-pointer svg{display:block;width:21px;height:24px}
    .sw-pointer span,.sw-edge small{position:absolute;left:16px;top:19px;white-space:nowrap;background:var(--accent);color:#101115;font:700 12px/1.2 'Plus Jakarta Sans',sans-serif;padding:5px 9px;border-radius:2px 10px 10px 10px}
    .sw-pointer.flip span{left:auto;right:1px;border-radius:10px 2px 10px 10px}
    .sw-edge{border:1px solid;box-shadow:0 0 0 1px #0002}
    .sw-edge:before,.sw-edge:after{content:'';position:absolute;width:6px;height:6px;background:white;border:1px solid;left:-4px;top:-4px}
    .sw-edge:after{left:auto;top:auto;right:-4px;bottom:-4px}
    .sw-edge small{left:0;top:-23px;border-radius:4px;font:11px monospace;padding:3px 6px}
    .sw-edge.type{border:0;border-left:2px solid;animation:sw-blink .55s steps(2) infinite}
    .sw-edge.type:before,.sw-edge.type:after,.sw-edge.type small{display:none}
    @keyframes sw-blink{50%{opacity:.4}}
    .sw-edge.guide:before{width:200vw;height:0;left:-100vw;border:0;border-top:1px dashed;top:0}
    .sw-edge.guide:after{width:0;height:200vh;top:-100vh;left:0;border:0;border-left:1px dashed}
    .sw-tools{position:fixed;z-index:65;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;align-items:center;padding:5px;gap:3px;background:#131519f5;border:1px solid #ffffff42;box-shadow:0 6px 21px #0004;border-radius:32px;text-shadow:none;white-space:nowrap}
    .sw-tools button{font:700 12px 'Plus Jakarta Sans',sans-serif;color:white;padding:9px 12px;background:none;border:none;border-radius:24px;cursor:pointer}
    .sw-tools button:hover,.sw-tools button:focus-visible{background:#ffffff24}
    .sw-tools button:last-child{background:#d9ff00;color:#111}
    .sw-tools i{margin:0 7px 0 12px;width:8px;height:8px;border-radius:50%;background:#b69aff;box-shadow:5px 0 #6fcaff,10px 0 #d9ff00}
    .sw-wait{clip-path:inset(100%);pointer-events:none}
    .sw-running .hero-card{animation:none}
    .sw-running #stage:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0005,transparent 55%,#0002)}
    @media(max-width:650px){.sw-pointer span{font-size:10px;padding:4px 6px}.sw-pointer svg{width:16px;height:19px}.sw-running #stage:after{background:linear-gradient(#0002,#0007)}}
    @media print{.sw-layer,.sw-tools{display:none!important}.sw-running *{clip-path:none!important}}
  `;
  document.head.append(style);
  function make(parent, cls, html) {
    const e=document.createElement('div');
    e.className=cls;e.innerHTML=html;parent.append(e);return e;
  }
  const layer=make(document.body,'sw-layer','');
  layer.setAttribute('aria-hidden','true');
  const tools=make(document.body,'sw-tools','<i></i><button aria-label="Animation speed">1×</button><button>Replay</button><button>Skip animation</button>');
  const [speed,replay,skip]=tools.querySelectorAll('button');
  const roles=[['Writer','#ffb35a'],['Designer','#79ceff'],['Artist','#ff90a5'],['Developer','#91f5ae'],['Reviewer','#fbe275'],['Supervisor','#bea4ff']];
  const team=roles.map(([name,color])=>{
    const cursor=make(layer,'sw-pointer','<svg viewBox="0 0 22 25"><path d="M1 1L20 14L11 15L7 23Z" fill="currentColor" stroke="white" stroke-width="1.5" stroke-linejoin="round"/></svg><span>'+name+'</span>');
    const edge=make(layer,'sw-edge','<small></small>');
    for(const e of [cursor,edge]){e.style.setProperty('--accent',color);e.hidden=true}
    return {cursor,edge};
  });
  const jobs=[];
  function assign(role,kind,selectors,duration){
    document.querySelectorAll(selectors).forEach(el=>jobs.push({el,role,kind,duration}));
  }
  assign(0,'type','h1,.hello-heading,.bio-subhead,.editorial-title,.create-title,.footer-mid',1180);
  assign(1,'box','.role-badge,.skills-marquee,.statement-card,.services-list-title,.btn-contact-rect,.footer-right',680);
  assign(2,'photo','#stage',1480);
  assign(2,'box','.paper-note,.ideas-row,.stats-row,.social-row',670);
  assign(3,'box','.tags,.hero-cta-row,.service-item,.project-item',720);
  assign(4,'guide','.handwritten-tag,.edu-title,.edu-meta,.exp-item,.services-list li,.projects-header,.coords-block,.signature',460);
  assign(5,'type','.hero-sub,.bio-intro,.bio-copy,.editorial-desc,.create-note',960);
  const byElement=new Map(jobs.map(j=>[j.el,j]));
  let running=false,raf=0,last=0,rate=1,rush=0,previous=scrollY;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  const point=(e,x,y)=>e.style.transform='translate3d('+x+'px,'+y+'px,0)';
  function finish(j){
    j.done=true;j.el.style.clipPath='';j.el.classList.remove('sw-wait');
    observer.unobserve(j.el);
    const a=team[j.role];
    if(a.job===j){a.job=null;a.cursor.hidden=a.edge.hidden=true}
  }
  function stop(){
    running=false;cancelAnimationFrame(raf);raf=0;observer.disconnect();
    jobs.forEach(finish);document.body.classList.remove('sw-running');tools.remove();layer.remove();
  }
  // Measure actual character positions so wrapping and the highlighted name stay intact.
  function measure(el,r){
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange(),chars=[];
    while(walker.nextNode()){
      const n=walker.currentNode;
      for(let i=0;i<n.length;i++){
        if(!n.data[i].trim())continue;
        range.setStart(n,i);range.setEnd(n,i+1);
        const b=range.getBoundingClientRect();
        if(b.width)chars.push([b.right-r.left,b.top-r.top,b.height]);
      }
    }
    return chars;
  }
  function draw(a,j,r,u){
    const {edge,cursor}=a,w=r.width,h=r.height;
    let x=0,y=0,clip='inset(100%)';
    if(j.kind==='type' && j.chars.length){
      const n=Math.floor(u*j.chars.length),[right,top,height]=j.chars[Math.max(0,n-1)];
      x=n?right:0;y=top+height*.67;
      const line=Math.max(0,top+height*.09),bottom=top+height*.96;
      if(n)clip='polygon(-5% -10%,105% -10%,105% '+line+'px,'+x+'px '+line+'px,'+x+'px '+bottom+'px,-5% '+bottom+'px)';
      edge.style.height=height*.78+'px';edge.style.width='0px';
      point(edge,r.left+x,r.top+line);
    }else if(j.kind==='photo'){
      y=h*ease(u);x=w*(.58+.18*Math.sin(u*Math.PI));
      clip='inset(0 0 '+(100-ease(u)*100)+'% 0)';
      edge.style.width=w+'px';edge.style.height='0px';point(edge,0,y);
    }else{
      x=w*ease(u);y=h*ease(clamp(u*1.4));
      clip='inset(-5% '+(100-105*ease(u))+'% '+(100-105*ease(clamp(u*1.4)))+'% -5%)';
      edge.style.width=x+'px';edge.style.height=y+'px';point(edge,r.left,r.top);
      edge.firstChild.textContent=Math.round(x)+' × '+Math.round(y);
    }
    j.el.style.clipPath=clip;
    const fly=ease(clamp(j.time/230));
    a.x=a.fromX+(r.left+x-a.fromX)*fly;
    a.y=a.fromY+(r.top+y-a.fromY)*fly-24*Math.sin(Math.PI*fly);
    cursor.classList.toggle('flip',a.x>innerWidth-110);
    point(cursor,a.x,a.y);
    edge.hidden=fly<1||j.kind==='photo';
    cursor.hidden=false;
  }
  function wake(){if(running&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
  function tick(now){
    raf=0;
    try{
      const dt=Math.min(60,now-last)*rate*(now<rush?2.4:1);last=now;
      let busy=false;
      for(const a of team){
        if(!a.job)continue;
        const j=a.job,r=j.el.getBoundingClientRect();
        if(r.bottom<0||r.top>innerHeight+40||!r.width){finish(j);continue}
        j.time+=dt;
        const u=clamp((j.time-230)/j.duration);
        if(u>=1)finish(j);else draw(a,j,r,u);
        busy=true;
      }
      for(const j of jobs){
        if(!j.ready||j.done||team[j.role].job)continue;
        const a=team[j.role],r=j.el.getBoundingClientRect();
        if(r.bottom<0){finish(j);continue}
        if(r.top>=innerHeight)continue;
        j.el.classList.remove('sw-wait');
        j.el.style.clipPath='inset(100%)';
        a.job=j;a.fromX=a.x;a.fromY=a.y;j.time=0;
        a.edge.className='sw-edge '+j.kind;
        if(j.kind==='type')j.chars=measure(j.el,r);
        busy=true;
      }
      if(busy)raf=requestAnimationFrame(tick);
      if(jobs.every(j=>j.done))stop();
    }catch(error){stop();console.warn(error)}
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const j=byElement.get(entry.target);
      if(j.done)continue;
      j.ready=entry.isIntersecting;
      if(!j.ready&&entry.boundingClientRect.bottom<0)finish(j);
    }
    wake();
  });
  function start(){
    running=true;document.body.classList.add('sw-running');
    team.forEach((a,i)=>{a.x=innerWidth*.5+(i-3)*18;a.y=innerHeight*.42+(i%2)*32});
    for(const j of jobs){
      j.ready=j.done=false;
      if(j.el.getBoundingClientRect().bottom<0||location.hash&&j.el.id==='stage'){finish(j);continue}
      j.el.classList.add('sw-wait');observer.observe(j.el);
    }
  }
  speed.onclick=()=>{rate=rate%3+1;speed.textContent=rate+'×'};
  skip.onclick=stop;
  replay.onclick=()=>{
    observer.disconnect();jobs.forEach(finish);
    window.scrollTo({top:0,behavior:'instant'});start();
  };
  document.addEventListener('focusin',e=>{if(running)for(const j of jobs)if(!j.done&&j.el.contains(e.target))finish(j)});
  addEventListener('scroll',()=>{
    if(Math.abs(scrollY-previous)>18)rush=performance.now()+380;
    previous=scrollY;wake();
  },{passive:true});
  addEventListener('resize',()=>{if(running)team.forEach(a=>{if(a.job)finish(a.job)})});
  reduced.addEventListener('change',()=>{if(reduced.matches)stop()});
  start();
})();
