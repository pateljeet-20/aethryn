'use strict';
const get = selector => document.querySelector(selector);
const directory = get('#directory');
function openIndex() {
  directory.showModal();
  get('#menu').setAttribute('aria-expanded','true');
}
get('#menu').onclick = openIndex;
get('.close').onclick = () => directory.close();
directory.onclose = () => get('#menu').setAttribute('aria-expanded','false');
if (get('#world')) gallery();

function gallery() {
  const planes = [...document.querySelectorAll('.plane')];
  const captions = [...document.querySelectorAll('.caption')];
  const orbs = [...document.querySelectorAll('.orb')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#f8e5e9','#ffddc7','#d3f0fa','#ffd4ca','#eadffc','#f5efc9','#f9d9ea'];
  // Each pose specifies the centre, scale, orientation and camera depth.
  const wide = [
    [10,36,.47,32,-12,110], [84,20,.36,-26,10,-80],
    [92,68,.49,-34,-10,120], [22,80,.32,25,11,-65],
    [37,15,.20,18,-9,-220], [66,84,.19,-22,9,-180]
  ];
  const tall = [
    [12,26,.51,29,-12,120],[79,19,.38,-18,10,-100],
    [92,71,.46,-27,-10,80],[20,78,.35,24,11,-40],
    [42,13,.20,22,-10,-230],[57,85,.2,-15,9,-170]
  ];
  const poses = planes.map(()=>[50,50,.01,0,0,-1400]);
  let active = 0, lastFrame = 0, lock = 0, mx = 0, my = 0, x = 0, y = 0;
  let sound, volume;
  const audio = get('#audio');
  audio.onclick = async () => {
    if (!sound) {
      sound = new AudioContext();
      volume = sound.createGain();
      volume.gain.value = 0;
      volume.connect(sound.destination);
      for (const frequency of [110,164.81,220.4,277.18,329.63]) {
        const oscillator = sound.createOscillator();
        oscillator.frequency.value = frequency;
        oscillator.connect(volume);
        oscillator.start();
      }
    }
    await sound.resume();
    const on = audio.getAttribute('aria-pressed') !== 'true';
    volume.gain.setTargetAtTime(on ? .018 : 0,sound.currentTime,.15);
    audio.setAttribute('aria-pressed',String(on));
    audio.lastChild.textContent = on ? 'Sound on' : 'Sound off';
  };
  function select(number) {
    active = (number + 7) % 7;
    get('.intro').hidden = active !== 0;
    get('#index').lastChild.textContent = active ? ' Gallery' : ' Index';
    get('.scroll').hidden = active !== 0;
    get('.controls').hidden = active === 0;
    get('#count').textContent = '0'+active+' / 06';
    document.body.style.backgroundColor = colors[active];
    document.body.style.setProperty('--scene',colors[active]);
    captions.forEach((caption,i) => caption.hidden = active !== i+1);
    planes.forEach((plane,i) => {
      plane.tabIndex = active && active !== i+1 ? -1 : 0;
      plane.setAttribute('aria-label',active === i+1 ? 'Open '+captions[i].querySelector('h2').textContent : 'Focus '+captions[i].querySelector('h2').textContent);
    });
    if (location.protocol !== 'file:' && location.hash !== '#'+active) history.replaceState(null,'','#'+active);
  }
  get('#index').onclick = () => {
    if (active) select(0);
    else openIndex();
  };
  get('.enter').onclick = get('.scroll').onclick = () => select(1);
  get('.prev').onclick = () => select(active-1);
  get('.next').onclick = () => select(active+1);
  planes.forEach((plane,i) => {
    plane.onclick = () => active === i+1 ? captions[i].querySelector('a').click() : select(i+1);
    scatter(plane,i);
  });
  addEventListener('keydown',event => {
    if (directory.open) return;
    if (['ArrowRight','ArrowDown','PageDown'].includes(event.key)) select(active+1);
    if (['ArrowLeft','ArrowUp','PageUp'].includes(event.key)) select(active-1);
    if (['Escape','Home'].includes(event.key)) select(0);
  });
  addEventListener('wheel',event => {
    if (directory.open || event.ctrlKey || performance.now()<lock) return;
    const delta = Math.abs(event.deltaX)>Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta)<5 && !event.deltaMode) return;
    lock = performance.now()+850;
    select(active+Math.sign(delta));
  },{passive:true});
  let touch;
  addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
  addEventListener('touchend',e=>{
    if (!touch || directory.open) return;
    const dx=touch.clientX-e.changedTouches[0].clientX, dy=touch.clientY-e.changedTouches[0].clientY;
    const delta=Math.abs(dx)>Math.abs(dy)?dx:dy;
    if (Math.abs(delta)>45) select(active+Math.sign(delta));
    touch=null;
  });
  addEventListener('pointermove',event=>{
    mx=event.clientX/innerWidth-.5;
    my=event.clientY/innerHeight-.5;
  });
  function render(now) {
    const elapsed = Math.min(80,now-lastFrame);
    lastFrame=now;
    const motion = !reduced.matches;
    const ease = motion ? 1-Math.exp(-elapsed/180) : 1;
    x += ((motion?mx:0)-x)*ease;
    y += ((motion?my:0)-y)*ease;
    const t = motion ? now/1000 : 0;
    const portrait = innerWidth<741 && innerHeight>500;
    const layout = portrait ? tall : wide;
    planes.forEach((plane,i)=>{
      const distance = i+1-active;
      let target=layout[i];
      if (active && distance===0) target = portrait ? [50,31,1.04,-8,3,40] : [72,49,.95,-14,4,45];
      if (active && distance!==0) {
        const side = distance<0 ? -1 : 1;
        target = [50+side*(53+Math.abs(distance)*6),i%2?18:82,.27,-side*45,side*13,-300];
      }
      const pose=poses[i];
      target.forEach((value,j)=>pose[j]+=(value-pose[j])*ease);
      const [cx,cy,scale,turn,roll,z]=pose;
      const depth=1-z/1100;
      const drift=motion?Math.sin(t*.72+i*1.9):0;
      const tx=(cx-50)*innerWidth/100*depth+x*scale*50;
      const ty=(cy-50)*innerHeight/100*depth+y*scale*36+drift*7;
      plane.style.transform='translate(-50%,-50%) translate3d('+tx+'px,'+ty+'px,'+z+'px) rotateY('+(turn+x*14)+'deg) rotateX('+(-y*12+drift*3)+'deg) rotateZ('+(roll+drift*1.8)+'deg) scale('+scale+')';
      plane.style.zIndex=String(Math.round(1500+z));
      plane.style.opacity=active && distance!==0 ? '0' : '1';
      plane.style.pointerEvents=active && distance!==0 ? 'none':'auto';
    });
    orbs.forEach((orb,i)=>{
      const [ox,oy] = [[77,75],[26,25],[63,18]][i];
      orb.style.transform='translate(-50%,-50%) translate(' + ((ox-50)*innerWidth/100-x*52)+'px,'+((oy-50)*innerHeight/100-y*50+Math.sin(t+i)*12)+'px)';
      orb.style.opacity=active ? '0':'1';
    });
    requestAnimationFrame(render);
  }
  select(/^[0-6]$/.test(location.hash.slice(1)) ? Number(location.hash.slice(1)) : 0);
  requestAnimationFrame(render);
}

// Scatter fragments from the local artwork under a moving pointer.
function scatter(plane,index) {
  const canvas=document.createElement('canvas');
  canvas.width=600;
  canvas.height=397;
  plane.firstChild.append(canvas);
  const context=canvas.getContext('2d');
  const atlas=new Image();
  atlas.src='assets/exhibits.webp';
  const particles=[];
  let running=false;
  plane.addEventListener('pointermove',event=>{
    if (!atlas.naturalWidth || event.pointerType==='touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds=plane.getBoundingClientRect();
    const u=(event.clientX-bounds.left)/bounds.width;
    const v=(event.clientY-bounds.top)/bounds.height;
    for(let i=0;i<16 && particles.length<300;i++){
      const a=u*600+Math.random()*56-28,b=v*397+Math.random()*56-28;
      particles.push({a,b,x:a,y:b,dx:Math.random()*6-3,dy:Math.random()*6-3,life:1});
    }
    if(!running) animate();
  });
  function animate(){
    context.clearRect(0,0,600,397);
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];
      p.x+=p.dx;
      p.y+=p.dy;
      p.life-=.035;
      if(p.life<=0){particles.splice(i,1);continue;}
      context.globalAlpha=p.life;
      context.drawImage(atlas,(index%2+p.a/600)*atlas.width/2,(Math.floor(index/2)+p.b/397)*atlas.height/3,8,8,p.x,p.y,8,8);
    }
    running=particles.length>0;
    if(running) requestAnimationFrame(animate);
  }
}
const enquiry = document.querySelector('#enquiry');
if (enquiry) {
  // Set this to the verified Aethryn inbox to enable opening an addressed email draft.
  const contactEmail = '';
  const service = enquiry.elements.service;
  const requested = new URLSearchParams(location.search).get('service');
  if ([...service.options].some(option => option.value === requested)) service.value = requested;
  const result = document.querySelector('#enquiry-result');
  const brief = result.querySelector('textarea');
  const status = document.querySelector('#form-status');
  const email = document.querySelector('#email-brief');
  enquiry.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(enquiry);
    brief.value = [
      'Aethryn project enquiry', '',
      'Name: ' + data.get('name').trim(),
      'Work email: ' + data.get('email').trim(),
      'Company: ' + (data.get('company').trim() || 'Unspecified'),
      'Service: ' + service.selectedOptions[0].textContent,
      '', data.get('project').trim()
    ].join('\n');
    if (contactEmail) {
      email.href = 'mailto:' + contactEmail + '?subject=Aethryn%20project%20enquiry&body=' + encodeURIComponent(brief.value);
      email.hidden = false;
    }
    result.hidden = false;
    brief.focus();
    status.textContent = 'Your brief is ready.';
  });
  document.querySelector('#copy-brief').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(brief.value);
      status.textContent = 'Project brief copied.';
    } catch {
      brief.focus();
      brief.select();
      status.textContent = 'The project brief is selected. Use your device’s copy command.';
    }
  });
  document.querySelector('#download-brief').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([brief.value], {type: 'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Aethryn_Project_Brief.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

