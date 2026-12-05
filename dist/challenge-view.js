import {challenges,stages,modifiers,gels,aims,startingLights,challengeScene,scoreChallenge} from './challenges.js?v=0.8.0';
import {attachPlan} from './studio-plan.js?v=0.8.0';
import {renderPortrait} from './portrait-renderer.js?v=0.7.64';

const store='workshop-lighting-scores-v1';
function readScores(){
  try{
    const saved=JSON.parse(localStorage.getItem(store));
    return Object.fromEntries(challenges.flatMap(({id})=>Number.isInteger(saved?.[id])&&saved[id]>=0&&saved[id]<=100?[[id,saved[id]]]:[]));
  }catch{return {};}
}
const photo=c=>`<img src="./assets/challenges/${c.id}.webp" alt="Reference portrait ${c.id}" width="320" height="400" loading="lazy">`;
const options=(obj,label=k=>k)=>Object.keys(obj).map(k=>`<option value="${k}">${label(k)}</option>`).join('');
const sliders=[
  ['angle','Direction',-180,180,5,'°'],['height','Height',.5,2.5,.1,' m'],
  ['distance','Distance',.5,1.7,.1,' m'],['ev','Power',-4,2,.5,' EV']
];
function feedback(c,lights){
  const key=c.lights[0];
  const nearby=lights.filter(l=>l.on).map(l=>({...l,delta:Math.abs(l.angle-key.angle)}))
    .sort((a,b)=>a.delta-b.delta)[0];
  if(nearby.delta>15)return 'Pattern correct. Check which cheek the key reaches.';
  if(Math.abs(nearby.height-key.height)>.2)return 'Pattern correct. Compare the nose shadow and adjust key height.';
  if(nearby.shape!==key.shape)return 'Pattern correct. Compare shadow softness and modifier size.';
  return 'Pattern correct. Compare light positions, aim, color and power.';
}
function gallery(main){
  const scores=readScores();
  main.innerHTML=`<section class="matches"><a href="#learn/library">← Browse lessons</a>
    <h1 tabindex="-1">Lighting challenges</h1>
    <p>Read the portrait, rebuild the light and check your setup. Each round uses a fixed practice studio. Your lab stays as you left it.</p>
    ${stages.map((name,i)=>`<section><h2>${name}</h2><div class="match-cards">${challenges.filter(c=>c.stage===i).map(c=>
      `<a href="#challenges/${c.id}">${photo(c)}<span>${c.id} <small>${scores[c.id]===undefined?'Try it →':'Best '+scores[c.id]+'/100'}</small></span></a>`).join('')}</div></section>`).join('')}</section>`;
  main.querySelector('h1').focus({preventScroll:true});
}
export function mountChallenges(main,id){
  const c=challenges.find(item=>item.id===id);
  if(!c)return gallery(main);
  const next=challenges[Number(c.id)];
  let lights=startingLights(),index=0,hints=0,solution,frame;
  const letters='ABCD'.slice(0,c.stage+1);
  main.innerHTML=`<section class="matches" id="match"><a href="#challenges">← All challenges</a>
    <h1 tabindex="-1">Match portrait ${id} <small>/ 20</small></h1>
    <div class="match-layout"><div>
      <div class="match-pair"><figure><figcaption>Reference</figcaption>${photo(c)}</figure>
      <figure class="match-attempt"><figcaption>Your light <span data-portrait-quality>Preparing…</span></figcaption><canvas class="attempt" width="320" height="400" aria-label="Your rendered portrait"></canvas><span data-portrait-status class="match-status">Preparing portrait…</span></figure></div>
    </div>
    <div class="match-controls">
      <label>Which pattern do you see?<select id="guess"><option value="">Choose a pattern…</option>${c.options.map(o=>`<option>${o}</option>`).join('')}</select></label>
      <div class="match-lights" ${c.stage?'':'hidden'}>${[...letters].map((l,i)=>`<button class="quiet" data-slot="${i}">${l}</button>`).join('')}<label><input type="checkbox" data-match="on"><span data-switch></span></label></div>
      <fieldset><legend class="small">Position and shape</legend>
      <label>Modifier<select data-match="shape">${options(modifiers,k=>modifiers[k][0])}</select></label>
      ${sliders.map(([k,name,min,max,step])=>`<label>${name}<output data-value="${k}"></output><input type="range" min="${min}" max="${max}" step="${step}" data-match="${k}"></label>`).join('')}
      ${c.stage?`<div class="match-extra"><label>Aim<select data-match="aim">${options(aims)}</select></label><label>Gel<select data-match="gel">${options(gels)}</select></label></div>`:''}
      </fieldset>
      <div class="match-buttons"><button data-check>Compare</button><button class="quiet" data-hint>Hint</button><button class="quiet" data-reveal>Reveal</button></div>
      <p role="status" data-result></p><p data-clue></p>
      <details class="match-map"><summary>Move lights on the floor plan</summary><canvas aria-label="Drag your lights, or use Direction and Distance above"></canvas></details>
      <button class="quiet" data-reset>Start over</button>
    </div></div>
    <section hidden class="match-solution"><h2 tabindex="-1">${c.answer}</h2>
      <div><canvas inert aria-label="Solution floor plan"></canvas>
      <div><p>${c.why}</p><p class="small">0° is in front of the sitter. Positive angles go toward camera right. Measure distance along the floor. EV is relative flash output.</p>${c.lights.some(l=>l.angle===0)?'<p>These marks locate the flash heads. Offset the stands with suitable supports and leave the lens a clear view between the lights.</p>':''}<ol type="A">${c.lights.map(l=>`<li>${modifiers[l.shape][0]}, ${l.angle}°, ${l.distance} m away, ${l.height} m high, ${l.ev} EV · ${l.aim}, ${l.gel.toLowerCase()} light</li>`).join('')}</ol>
      <a href="#challenges${next?'/'+next.id:''}">${next?'Next portrait →':'Back to challenges →'}</a></div></div>
    </section></section>`;
  const root=main.querySelector('#match'),$=s=>root.querySelector(s);
  const result=$('[data-result]'),guess=$('#guess');
  $('h1').focus({preventScroll:true});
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
    sliders.forEach(([k,,,,,unit])=>$('[data-value="'+k+'"]').textContent=l[k]+unit);
  }
  function draw(){
    result.textContent='';
    sync();
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      // Both frames use direct software lighting for a like-for-like comparison.
      renderPortrait($('.attempt'),challengeScene(c,lights),{engine:'software'});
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
    onSelect:id=>{if(letters.includes(id)){index=letters.indexOf(id);sync();}},
    onMove:(id,{x,y})=>{
      if(!letters.includes(id))return;
      index=letters.indexOf(id);
      Object.assign(lights[index],{angle:5*Math.round(Math.atan2(x,-y)*36/Math.PI),
        distance:Math.min(1.7,Math.max(.5,Math.round(Math.hypot(x,y)*10)/10)),on:true});
      draw();
    }
  });
  root.oninput=e=>{
    const t=e.target,k=t.dataset.match;
    if(t===guess){result.textContent='';return;}
    if(!k)return;
    lights[index][k]=t.type==='checkbox'?t.checked:t.type==='range'?Number(t.value):t.value;
    draw();
  };
  root.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-slot')){index=+b.dataset.slot;sync();plan.redraw();}
    if(b.hasAttribute('data-check')){
      if(!guess.value){result.textContent='Choose a pattern first.';focusGuess();return;}
      const score=scoreChallenge(c,lights,guess.value);
      const count=lights.filter(l=>l.on).length;
      const tip=count!==c.lights.length?'Check the number of active lights.':guess.value!==c.answer?'Read the pattern again.':score===100?'Exact match.':feedback(c,lights);
      result.textContent=`Setup match ${score}/100. ${tip} Pattern 15 pts, lighting 85 pts. Other setups can look similar.`;
      if(!solution){
        const scores=readScores();
        scores[id]=Math.max(scores[id]||0,score);
        try{localStorage.setItem(store,JSON.stringify(scores));}catch{result.textContent+=' Score could not be saved.';}
      }
    }
    if(b.hasAttribute('data-hint')){
      hints++;
      $('[data-clue]').textContent=c.hint+(hints>1?` Try ${c.lights.length} light${c.stage?'s':''}, starting with a ${modifiers[c.lights[0].shape][0].toLowerCase()} ${c.lights[0].angle===0?'above the lens':c.lights[0].angle<0?'on camera left':'on camera right'}.`:'');
      b.textContent=hints===1?'More help':'Hints shown';b.disabled=hints>=2;
    }
    if(b.hasAttribute('data-reveal')){
      $('.match-solution').hidden=false;
      solution??=attachPlan($('.match-solution canvas'),{getState:()=>planScene(c.lights),getSelected:()=>''});
      $('.match-solution h2').focus();$('.match-solution').scrollIntoView({block:'nearest'});
    }
    if(b.hasAttribute('data-reset')){
      lights=startingLights();index=hints=0;guess.value='';
      $('[data-hint]').disabled=false;$('[data-hint]').textContent='Hint';$('[data-clue]').textContent='';
      solution?.destroy();solution=null;$('.match-solution').hidden=true;
      draw();focusGuess();
    }
  };
  draw();
  return ()=>{cancelAnimationFrame(frame);plan.destroy();solution?.destroy();};
}
