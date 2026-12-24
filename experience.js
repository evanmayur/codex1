/* Progressive scene choreography. Native scrolling stays in control. */
(()=>{
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
history.scrollRestoration='manual';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sceneData={strategy:{art:'observatory',title:'The observatory',message:'A new perspective changes everything.',object:'astrolabe',label:'Turn the astrolabe',service:'Brand strategy'},identity:{art:'gallery',title:'The gallery',message:'An identity with a world of its own.',object:'frame',label:'Reimagine the portrait',service:'Brand identity'},content:{art:'garden',title:'The garden of stories',message:'Give your story a life beyond the frame.',object:'trumpet',label:'Make some creative noise',service:'Content and social'},digital:{art:'gallery',title:'The portal',message:'Step into the next possibility.',object:'portal',label:'Open the digital portal',service:'Web and digital'}};
const orbitMarkup='<svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="96"/><ellipse cx="120" cy="120" rx="95" ry="32" transform="rotate(-35 120 120)"/><ellipse cx="120" cy="120" rx="35" ry="95" transform="rotate(-35 120 120)"/><path d="M20 120H220M120 20V220"/><circle cx="120" cy="120" r="18"/></svg>';
const scenes=[];
Object.entries(sceneData).forEach(([id,data])=>{
const section=q('#'+id),stage=section.querySelector('.chapter-intro');
stage.querySelectorAll('.orbit,.identity-stamp,.phone').forEach(n=>n.remove());
const runway=document.createElement('div');runway.className='scene-runway';stage.before(runway);runway.append(stage);stage.classList.add('scene-stage');
const copy=document.createElement('div');copy.className='scene-copy';while(stage.firstChild)copy.append(stage.firstChild);stage.append(copy);
const art=document.createElement('div');art.className='scene-art';art.style.backgroundImage=`url('assets/${data.art}.png')`;stage.prepend(art);
const sky=document.createElement('div');sky.className='scene-dust';sky.setAttribute('aria-hidden','true');stage.append(sky);
const message=document.createElement('p');message.className='scene-message';message.textContent=data.message;stage.append(message);
const object=document.createElement('button');object.className='art-object '+data.object;object.setAttribute('aria-label',data.label);object.innerHTML=data.object==='astrolabe'?'<img src="assets/astrolabe.png" alt="" width="1024" height="1536"><span>Turn the astrolabe ＋</span>':data.object==='frame'?'<span class="frame-face">f<span>ifth avenue</span><i>the art of being you</i></span><span class="object-caption">Reimagine the portrait ＋</span>':data.object==='trumpet'?'<span class="trumpet-body">✦</span><span>Make some creative noise ＋</span>':'<span class="portal-door">'+orbitMarkup+'</span><span>Open the portal ＋</span>';
stage.append(object);
const caption=document.createElement('div');caption.className='scene-caption';caption.innerHTML=`<span>${data.title}</span><span>Scroll to explore · Click to discover</span>`;stage.append(caption);
const note=document.createElement('p');note.className='object-note';note.setAttribute('role','status');stage.append(note);
let clicks=0;object.addEventListener('click',()=>{clicks++;object.classList.toggle('activated');if(data.object==='astrolabe'){object.style.setProperty('--turn',`${clicks*30}deg`);note.textContent=['Find your north. Start with a clear purpose.','Connect the stars. Understand your audience.','Choose your orbit. Own a distinctive position.'][((clicks-1)%3)]}else if(data.object==='frame'){stage.dataset.palette=String(clicks%3);note.textContent=['A new colour. A new character.','Classic roots. Unexpected expression.','Your identity, in a different light.'][clicks%3]}else if(data.object==='trumpet'){stage.classList.toggle('broadcast');note.textContent=clicks%2?'An idea worth sharing travels further.':'A clear voice makes a lasting impression.'}else{stage.classList.toggle('portal-open');note.textContent=clicks%2?'A new world opens with a little curiosity.':'Every experience starts with an invitation.'}});
const explore=document.createElement('button');explore.className='scene-explore';explore.textContent='Explore '+id;explore.addEventListener('click',()=>section.querySelector('.content-wrap').scrollIntoView({behavior:reduced.matches?'instant':'smooth'}));stage.append(explore);
scenes.push({section,stage,runway,copy,art,message,object});
});
// A constellation and a moving medallion remain independent foreground layers.
const hero=q('.hero');
const heroObject=document.createElement('button');heroObject.className='hero-relic';heroObject.setAttribute('aria-label','Discover the creative renaissance');heroObject.innerHTML='<img src="assets/astrolabe.png" alt=""><span>Curiosity changes everything ＋</span>';hero.append(heroObject);heroObject.addEventListener('click',()=>{q('#strategy').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})});
const seal=document.createElement('button');seal.className='renaissance-seal';seal.setAttribute('aria-label','Explore our creative world');seal.innerHTML='<span>FIFTH AVENUE</span><b>✳</b><span>A NEW PERSPECTIVE</span>';hero.append(seal);seal.addEventListener('click',()=>q('#work').scrollIntoView({behavior:reduced.matches?'instant':'smooth'}));
const hint=document.createElement('a');hint.className='scroll-invitation';hint.href='#strategy';hint.textContent='Scroll into a new world';hero.append(hint);
// Objects in the editorial panels have real, keyboard-accessible actions.
function makeButton(node,label,fn){const b=document.createElement('button');b.className=node.className;b.innerHTML=node.innerHTML;b.setAttribute('aria-label',label);node.replaceWith(b);b.addEventListener('click',fn);return b}
makeButton(q('.idea-art'),'Explore a new brand idea',()=>q('[data-service="Brand strategy"]').click());
makeButton(q('.map-art'),'Explore campaign planning',()=>q('[data-service="Campaign planning"]').click());
makeButton(q('.wordmark'),'Change the brand expression',e=>{const words=['a little<br><i>extraordinary.</i>','beautifully<br><i>unexpected.</i>','always<br><i>unmistakable.</i>'];const b=e.currentTarget;b.dataset.step=String((Number(b.dataset.step||0)+1)%3);b.innerHTML=words[Number(b.dataset.step)]});
makeButton(q('.label-art'),'Explore the identity system',()=>q('[data-service="Brand identity"]').click());
q('.swatches').setAttribute('role','group');q('.swatches').setAttribute('aria-label','Try a brand colour');
qa('.swatches span').forEach((n,i)=>{const names=['Citron','Lilac','Vermilion','Ivory'];const colors=['#e8ff80','#c9b0ed','#f15b36','#f8e8cf'];const b=document.createElement('button');b.style.background=colors[i];b.setAttribute('aria-label','Try '+names[i]);b.setAttribute('aria-pressed','false');n.replaceWith(b);b.addEventListener('click',()=>{q('.wordmark').style.color=colors[i];qa('.swatches button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))})});
qa('.three-cols article').forEach(a=>{a.tabIndex=0;a.classList.add('tilt-card');a.addEventListener('pointermove',e=>{if(reduced.matches||document.body.classList.contains('paused'))return;const r=a.getBoundingClientRect();a.style.setProperty('--tilt',`${((e.clientX-r.left)/r.width-.5)*7}deg`)});a.addEventListener('pointerleave',()=>a.style.setProperty('--tilt','0deg'))});
// Scroll through the framed exhibition on desktop; swipe naturally on phones.
const work=q('#work'),galleryStage=work.querySelector('.content-wrap'),track=q('.projects');
galleryStage.classList.add('gallery-stage');work.classList.add('gallery-runway');
const windowEl=document.createElement('div');windowEl.className='gallery-window';track.before(windowEl);windowEl.append(track);
const controls=document.createElement('div');controls.className='gallery-controls';controls.innerHTML='<button type="button" aria-label="Previous concept">Previous</button><span>SCROLL THROUGH THE EXHIBITION</span><button type="button" aria-label="Next concept">Next</button>';galleryStage.append(controls);
let distance=0;
function galleryLayout(){const desktop=innerWidth>700&&!reduced.matches&&!document.body.classList.contains('paused');distance=desktop?Math.max(0,track.scrollWidth-windowEl.clientWidth):0;work.style.height=desktop?`${innerHeight+distance+240}px`:'auto';controls.hidden=!distance&&innerWidth>700}
controls.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{if(innerWidth<=700||reduced.matches){windowEl.scrollBy({left:(i?1:-1)*windowEl.clientWidth*.85,behavior:'smooth'})}else{scrollBy({top:(i?1:-1)*innerWidth*.5,behavior:'smooth'})}}));
qa('[data-filter]').forEach(b=>b.addEventListener('click',()=>{galleryLayout();schedule()}));
track.addEventListener('focusin',e=>{if(!e.target.matches('.project')||innerWidth<=700||!distance)return;const target=e.target.offsetLeft;scrollTo({top:work.offsetTop+Math.min(target,distance),behavior:reduced.matches?'instant':'smooth'})});
const progress=document.createElement('div');progress.className='reading-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
let queued=false;const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function update(){queued=false;const paused=document.body.classList.contains('paused')||reduced.matches;const vh=innerHeight;
scenes.forEach(s=>{const r=s.runway.getBoundingClientRect();if(r.bottom< -vh||r.top>vh*2)return;const p=clamp(-r.top/Math.max(1,r.height-vh));s.stage.style.setProperty('--progress',paused?0:p);s.art.style.transform=paused?'none':`translate3d(${s.section.id==='identity'?-p*4:0}%,${p*6}%,0) scale(${1.08+p*(s.section.id==='digital'?.3:.08)})`;s.copy.style.transform=paused?'none':`translate3d(0,${-p*150}px,0)`;s.copy.style.opacity=paused?1:1-clamp((p-.18)*3.4);s.message.style.opacity=paused?0:clamp((p-.52)*3.5);s.message.style.transform=`translateY(${(1-p)*55}px)`;s.object.style.setProperty('--scroll-y',paused?'0px':`${-p*95}px`);s.object.style.setProperty('--scroll-r',paused?'0deg':`${(p-.4)*(s.section.id==='content'?25:-12)}deg`)});
const wr=work.getBoundingClientRect();track.style.transform=distance&&!paused?`translate3d(${-clamp(-wr.top/Math.max(1,wr.height-vh))*distance}px,0,0)`:'none';
progress.style.transform=`scaleX(${scrollY/Math.max(1,document.documentElement.scrollHeight-vh)})`;
if(!paused){hero.style.setProperty('--hero-shift',`${clamp(scrollY/vh)*80}px`);hero.querySelector('.edition').style.transform=`translateY(${clamp(scrollY/vh)*-65}px)`}
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{galleryLayout();schedule()});
const onMotion=()=>{document.body.classList.toggle('reduced-scenes',reduced.matches||document.body.classList.contains('paused'));galleryLayout();schedule()};q('.motion').addEventListener('click',onMotion);reduced.addEventListener('change',onMotion);
qa('.scene-stage,.hero').forEach(stage=>{stage.addEventListener('pointermove',e=>{if(reduced.matches||document.body.classList.contains('paused')||e.pointerType==='touch')return;const r=stage.getBoundingClientRect();stage.style.setProperty('--pointer-x',`${((e.clientX-r.left)/r.width-.5)*12}px`);stage.style.setProperty('--pointer-y',`${((e.clientY-r.top)/r.height-.5)*8}px`)});stage.addEventListener('pointerleave',()=>{stage.style.setProperty('--pointer-x','0px');stage.style.setProperty('--pointer-y','0px')})});
onMotion();addEventListener('load',()=>{galleryLayout();if(location.hash){const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(target)target.scrollIntoView({behavior:'instant'});}schedule()});
})();



