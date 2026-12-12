import {detailStudy,solutionView} from './challenge-details.js?v=0.9.4';
import {challenges,stages,modifiers,gels,aims,startingLights,challengeScene,assessChallenge,sliders,restoreAttempt} from './challenges.js?v=1.0.4';
import {planChallenge,challengeSheet} from './challenge-plan.js?v=1.0.4';
import {attachPlan} from './studio-plan.js?v=1.0.4';
import {renderPortrait,disposePortraits} from './portrait-renderer.js?v=1.0.3';

const store='workshop-lighting-scores-v1';
function readScores(){
  try{
    const saved=JSON.parse(localStorage.getItem(store));
    return Object.fromEntries(challenges.flatMap(({id})=>Number.isInteger(saved?.[id])&&saved[id]>=0&&saved[id]<=100?[[id,saved[id]]]:[]));
  }catch{return {};}
}
const photo=c=>`<img src="./assets/challenges/${c.id}.webp" alt="Reference portrait ${c.id}" width="320" height="400" loading="lazy">`;
const options=(obj,label=k=>k)=>Object.keys(obj).map(k=>`<option value="${k}">${label(k)}</option>`).join('');
const draftKey=c=>'workshop-practice-draft-v1-'+c.id;
function readDraft(c){
  try{return restoreAttempt(c,sessionStorage.getItem(draftKey(c)));}catch{return null;}
}
function gallery(main){
  const scores=readScores();
  main.innerHTML=`<section class="matches"><a href="#learn/library">← Browse lessons</a>
    <h1 tabindex="-1">Lighting challenges</h1>
    <p>Read the portrait, rebuild the light and check your setup. Each round uses a fixed practice studio. You can leave and resume in this tab. Your lab stays as you left it.</p>
    ${stages.map((name,i)=>`<section><h2>${name}</h2><div class="match-cards">${challenges.filter(c=>c.stage===i).map(c=>
      `<a href="#challenges/${c.id}">${photo(c)}<span>${c.id} <small>${scores[c.id]===undefined?(readDraft(c)?'Resume →':'Try it →'):(readDraft(c)?'Resume · ':'Best ')+scores[c.id]+'/100'}</small></span></a>`).join('')}</div></section>`).join('')}</section>`;
  main.querySelector('h1').focus({preventScroll:true});
  return {sheet:()=>({title:'Lighting challenges',intro:'Practice list · five portraits at each level',
    rows:stages.map((stage,i)=>[stage,...challenges.filter(c=>c.stage===i).map(c=>'Portrait '+c.id+' · '+(scores[c.id]===undefined?'To try':'Best '+scores[c.id]+'/100'))])})};
}
export function mountChallenges(main,id,{profile,kit,fromStudio=false}={}){
  const c=challenges.find(item=>item.id===id);
  if(!c)return gallery(main);
  const next=challenges[Number(c.id)];
  const saved=readDraft(c);
  let lights=saved?.lights||startingLights(),index=saved?.index||0,hints=saved?.hints||0;
  let solution,frame,saveTimer,personal=false,checked=false,dirty=false;
  const adaptable=Boolean(profile||kit?.useCustom);
  const detail=detailStudy(id);
  const practice=planChallenge(c);
  let displayed=practice;
  const studioLabel=profile?'My Studio':'My kit';
  const letters='ABCD'.slice(0,c.stage+1);
  main.innerHTML=`<section class="matches" id="match"><a href="#challenges">← All challenges</a>
    <h1 tabindex="-1">Match portrait ${id} <small>/ 20</small></h1>
    <div class="match-layout"><div>
      <div class="match-pair"><figure><figcaption>Reference</figcaption><div class="match-crop">${photo(c)}</div></figure>
      <figure class="match-attempt"><figcaption>Your light</figcaption><div class="match-crop"><span data-portrait-quality>Preparing…</span><canvas class="attempt" width="320" height="400" aria-label="Your rendered portrait"></canvas><span data-portrait-status class="match-status">Preparing portrait…</span></div></figure></div>
      <button type="button" class="quiet match-detail" data-inspect aria-pressed="false">Detail · ${detail.label}</button>
    </div>
    <div class="match-controls">
      <label>Which pattern do you see?<select id="guess"><option value="">Choose a pattern…</option>${c.options.map(o=>`<option>${o}</option>`).join('')}</select></label>
      <div class="match-lights" ${c.stage?'':'hidden'}>${[...letters].map((l,i)=>`<button class="quiet" data-slot="${i}">${l}</button>`).join('')}<label><input type="checkbox" data-match="on"><span data-switch></span></label></div>
      <fieldset><legend class="small">Position and shape</legend>
      <label>Modifier<select data-match="shape">${options(modifiers,k=>modifiers[k][0])}</select></label>
      ${sliders.map(([k,name,min,max,step])=>`<label for="match-${k}">${name}<output aria-hidden="true" data-value="${k}"></output><input id="match-${k}" type="range" min="${min}" max="${max}" step="${step}" data-match="${k}"></label>`).join('')}
      ${c.stage?`<div class="match-extra"><label>Aim<select data-match="aim">${options(aims)}</select></label><label>Gel<select data-match="gel">${options(gels)}</select></label></div>`:''}
      </fieldset>
      <div class="match-buttons"><button data-check>Compare</button><button class="quiet" data-hint>Hint</button><button class="quiet" data-reveal aria-describedby="practice-rule">Reveal</button></div><small id="practice-rule">After Reveal, comparisons are practice only. Your best unaided score stays saved.</small>
      <p role="status" data-result></p><p data-clue></p>
      <details class="match-map"><summary>Move lights on the floor plan</summary><canvas aria-label="Drag your lights, or use Direction and Distance above"></canvas></details>
      <button class="quiet" data-reset>Start over</button>
    </div></div>
    <section hidden class="match-solution"><h2 tabindex="-1">${c.answer}</h2>
      <header class="solution-actions">
      ${adaptable?`<button class="quiet" data-adapt aria-pressed="false">Try in ${studioLabel}</button>`:`<a href="#lab/my-studio/${id}">Set up My Studio →</a>`}
      <button class="quiet" data-print-plan>Print plan</button>
      <a href="#challenges${next?'/'+next.id:''}">${next?'Next portrait →':'Back to challenges →'}</a></header>
      <div><div>
        <div class="match-pair" data-room-pair hidden>
          <figure><figcaption>Reference</figcaption>${photo(c)}</figure>
          <figure class="match-attempt"><figcaption>${studioLabel} <span data-portrait-quality>Preparing…</span></figcaption>
            <canvas class="room-render" width="320" height="400" aria-label="Predicted portrait with your equipment"></canvas>
            <span data-portrait-status class="match-status"></span></figure>
        </div>
        <canvas class="solution-map" inert aria-label="Solution floor plan"></canvas>
      </div>
      <div><p data-plan-title></p><div data-adjustments role="status"></div>
        <p>${c.why}</p>
        <ol type="A" data-positions></ol>
        <p class="small">0° is in front of the sitter. Positive angles go toward camera right. Measure distance along the floor. EV is relative flash output.</p>
        ${c.lights.some(l=>l.angle===0)?'<p>These marks locate the flash heads. Offset the stands with suitable supports and leave the lens a clear view.</p>':''}
      </div></div>
    </section></section>`;
  const root=main.querySelector('#match'),$=s=>root.querySelector(s);
  const result=$('[data-result]'),guess=$('#guess');
  guess.value=saved?.guess||'';
  $('h1').focus({preventScroll:true});
  function flush(){
    clearTimeout(saveTimer);
    if(!dirty)return;
    try{
      sessionStorage.setItem(draftKey(c),JSON.stringify({lights,index,hints,guess:guess.value,
        revealed:Boolean(solution),personal,checked}));
      dirty=false;
    }catch{ /* Storage may be disabled. The current attempt remains playable. */ }
  }
  function remember(){
    dirty=true;
    clearTimeout(saveTimer);
    saveTimer=setTimeout(flush,180);
  }
  window.addEventListener('pagehide',flush);
  function sync(){
    const l=lights[index];
    for(const b of root.querySelectorAll('[data-slot]')){
      b.setAttribute('aria-pressed',String(+b.dataset.slot===index));
      const active=lights[b.dataset.slot].on;
      b.textContent=letters[b.dataset.slot];
      b.dataset.lit=String(active);
      b.setAttribute('aria-label','Light '+b.textContent+(active?', on':', off'));
    }
    for(const el of root.querySelectorAll('[data-match]')){
      if(el.type==='checkbox')el.checked=l.on;
      else el.value=l[el.dataset.match];
    }
    $('[data-switch]').textContent='Enable '+letters[index];
    $('fieldset').disabled=!l.on;
    sliders.forEach(([k,,,,,unit])=>{
      $('[data-value="'+k+'"]').textContent=l[k]+unit;
      $('[data-match="'+k+'"]').setAttribute('aria-valuetext',l[k]+unit);
    });
  }
  function renderAttempt(){
    const scene=challengeScene(c,lights);
    if($('[data-inspect]').getAttribute('aria-pressed')==='true'){
      const {x,y,scale}=detail;
      scene.studyCrop={x,y,scale};
    }
    renderPortrait($('.attempt'),scene,{engine:'software'});
  }
  function draw(){
    checked=false;result.textContent='';
    sync();
    if(hints)showHint();
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      // Both frames use direct software lighting for a like-for-like comparison.
      renderAttempt();
      plan.redraw();
    });
  }
  function planScene(sources){
    const scene=challengeScene(c,sources);
    scene.lights=scene.lights.filter(l=>letters.includes(l.id));
    return scene;
  }
  function focusGuess(){
    guess.focus({preventScroll:true});
    guess.scrollIntoView({block:'center'});
  }
  const plan=attachPlan($('.match-map canvas'),{
    getState:()=>planScene(lights),getSelected:()=>letters[index],
    onSelect:id=>{if(letters.includes(id)){index=letters.indexOf(id);sync();remember();}},
    onMove:(id,{x,y})=>{
      if(!letters.includes(id))return;
      index=letters.indexOf(id);
      Object.assign(lights[index],{angle:5*Math.round(Math.atan2(x,-y)*36/Math.PI),
        distance:Math.min(1.7,Math.max(.5,Math.round(Math.hypot(x,y)*10)/10)),on:true});
      draw();remember();
    }
  });
  function compare(saveScore){
    if(!guess.value){result.textContent='Choose a pattern first.';focusGuess();return;}
    checked=true;
    const {score,pattern,lighting,tip}=assessChallenge(c,lights,guess.value);
    const summary=document.createElement('strong');
    summary.textContent='Setup match '+score+'/100';
    const breakdown=document.createElement('small');
    breakdown.textContent='Pattern '+pattern+'/15 · Lighting '+lighting+'/85'+(solution?' · Practice only':'')+' · This score compares setups. A different arrangement can give a similar portrait.';
    result.replaceChildren(summary,document.createTextNode(tip),breakdown);
    if(hints)showHint();
    if(saveScore&&!solution){
      const scores=readScores();
      scores[id]=Math.max(scores[id]||0,score);
      try{localStorage.setItem(store,JSON.stringify(scores));}catch{result.append(' Score could not be saved.');}
    }
  }
  function showHint(){
    const b=$('[data-hint]');
    const first=result.textContent.includes(c.hint)?detail.clue:c.hint;
    const {score,tip}=assessChallenge(c,lights,c.answer);
    const next=score===100?'Try changing the '+modifiers[c.lights[0].shape][0].toLowerCase()+' to a different modifier. Watch which shadow changes first.':tip;
    $('[data-clue]').textContent=hints===0?'':hints===1?first:
      detail.clue+(result.textContent.includes(next)?'':' '+next);
    b.textContent=['Hint','More help','Hints shown'][hints];b.disabled=hints>=2;
  }
  function solutionScene(){
    return {...displayed.scene,lights:displayed.scene.lights.filter(l=>l.on),studioProfile:displayed.profile};
  }
  function showSolution(adapt){
    personal=Boolean(adapt&&adaptable);
    displayed=personal?planChallenge(c,{profile,kit}):practice;
    const {scene,issues,notes}=displayed;
    $('.match-solution').hidden=false;
    $('[data-room-pair]').hidden=!personal;
    const toggle=$('[data-adapt]');
    if(toggle){
      toggle.setAttribute('aria-pressed',String(personal));
      toggle.textContent=personal?'Show reference plan':'Try in '+studioLabel;
    }
    $('[data-plan-title]').textContent=personal?(profile?.name||'Your kit')+' · Predicted result. Your attempt and score are unchanged.':'Reference setup';
    const alerts=$('[data-adjustments]');
    alerts.replaceChildren();
    for(const [items,kind] of [[issues,'issue'],[notes,'note']]){
      for(const text of items){
        const p=document.createElement('p');p.className=kind;p.textContent=text;alerts.append(p);
      }
    }
    if(personal&&issues.length){
      const a=document.createElement('a');
      const missing=scene.lights.some((l,i)=>l.kitMissing&&c.lights[i]);
      a.href=missing?'#equipment':'#lab/my-studio/'+id;
      a.textContent=missing?'Edit light assignments →':'Edit My Studio →';alerts.append(a);
    }
    $('[data-positions]').replaceChildren(...scene.lights.slice(0,c.lights.length).map((l,i)=>{
      const row=document.createElement('li'),source=c.lights[i];
      const name=personal&&kit?.useCustom?l.name+' · ':'';
      const shape=l.modifier==='softbox'?Math.round(l.size*100)+' cm softbox':modifiers[source.shape][0];
      const angle=Math.round(Math.atan2(l.x,-l.y)*180/Math.PI);
      row.textContent=l.on?`${name}${shape}, ${angle}°, ${Number(Math.hypot(l.x,l.y).toFixed(2))} m away, ${l.z} m high, ${l.ev} EV · ${source.aim}, ${source.gel.toLowerCase()} light`:'Unassigned · off in this preview';
      return row;
    }));
    const map=$('.solution-map');
    // Centred clamshell lights occupy nearly the same floor mark.
    const view=solutionView(scene),stacked=view.mode==='3d';
    map.setAttribute('aria-label',stacked?'Side view showing upper and lower lights':'Solution floor plan');
    solution?.destroy();
    solution=attachPlan(map,{getState:solutionScene,getSelected:()=>'',getView:()=>view});
    solution.redraw();
    if(personal)renderPortrait($('.room-render'),scene,{engine:'software'});
    else disposePortraits({except:$('.attempt')});
  }
  function inspect(active){
    const control=$('[data-inspect]');
    control.setAttribute('aria-pressed',String(active));
    control.textContent=active?'Full portrait':'Detail · '+detail.label;
    const reference=$('.match-crop img');
    reference.src='./assets/challenges/'+id+(active?'-detail':'')+'.webp';
    reference.alt=active?'Reference detail · '+detail.label:'Reference portrait '+id;
    $('.attempt').setAttribute('aria-label',active?'Your light · '+detail.label:'Your rendered portrait');
    renderAttempt();
  }
  function reset(){
    inspect(false);
    lights=startingLights();index=hints=0;guess.value='';
    showHint();
    solution?.destroy();solution=null;personal=false;
    disposePortraits({except:$('.attempt')});
    $('.match-solution').hidden=true;
    clearTimeout(saveTimer);dirty=false;
    try{sessionStorage.removeItem(draftKey(c));}catch{}
    draw();focusGuess();
  }
  root.oninput=e=>{
    const t=e.target,k=t.dataset.match;
    if(t===guess){checked=false;result.textContent='';if(hints)showHint();remember();return;}
    if(!k)return;
    lights[index][k]=t.type==='checkbox'?t.checked:t.type==='range'?Number(t.value):t.value;
    draw();remember();
  };
  root.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-inspect')){inspect(b.getAttribute('aria-pressed')!=='true');return;}
    if(b.hasAttribute('data-reset')){reset();return;}
    if(b.hasAttribute('data-print-plan')){window.print();return;}
    if(b.hasAttribute('data-slot')){index=+b.dataset.slot;sync();plan.redraw();}
    if(b.hasAttribute('data-check')){compare(true);if(guess.value)result.scrollIntoView({block:'nearest'});}
    if(b.hasAttribute('data-hint')){hints=Math.min(hints+1,2);showHint();$('[data-clue]').scrollIntoView({block:'nearest'});}
    if(b.hasAttribute('data-reveal')){
      showSolution(personal);
      $('.match-solution h2').focus({preventScroll:true});$('.match-solution').scrollIntoView({block:'start'});
    }
    if(b.hasAttribute('data-adapt'))showSolution(!personal);
    remember();
  };
  draw();
  if(saved){
    showHint();
    if(saved.revealed){
      showSolution(saved.personal||fromStudio);
      if(fromStudio)remember();
    }
    if(saved.checked&&guess.value)compare(false);
  }
  return {
    returnToSolution:Boolean(fromStudio&&solution),
    illustrate(packet){
      // The visible canvas may have collapsed under @media print. Draw the
      // current layout once at the plan's detached-canvas resolution.
      const strip=document.createElement('figure');
      strip.className='practice-print';
      const reference=$('.match-layout img').cloneNode(false);
      reference.src='./assets/challenges/'+id+'.webp';
      reference.alt='Reference portrait '+id;
      reference.loading='eager';
      const map=document.createElement('canvas');
      const state=solution?solutionScene():planScene(lights);
      attachPlan(map,{getState:()=>state,getView:()=>solutionView(state),getSelected:()=>''}).destroy();
      strip.append(reference,map);
      packet.querySelector('h2').after(strip);
    },
    sheet:()=>solution?challengeSheet(c,displayed,personal?'Adapted setup':'Reference'):
      challengeSheet(c,{scene:challengeScene(c,lights),issues:[],notes:[]},'attempt'),
    destroy(){
      flush();window.removeEventListener('pagehide',flush);
      cancelAnimationFrame(frame);plan.destroy();solution?.destroy();
    }
  };
}
