import {normalizeModifiers,starterKit,defaultKit,normalizeKit,serializeKit,parseKitJSON,KIT_SLOTS,KIT_LIMITS} from './kit.js?v=1.0.4';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(id,name,current)=>`<option value="${esc(id)}"${id===current?' selected':''}>${esc(name)}</option>`;

/** Exported to verify that imported names and notes stay inert in every field. */
export function kitEditorMarkup(input,selectedId){
  const kit=normalizeKit(input),selected=kit.lights.find(light=>light.id===selectedId)||kit.lights[0];
  const mods=normalizeModifiers(kit.modifiers);
  return `<section class="kit-editor" aria-labelledby="kit-heading">
    <div class="eyebrow">Make the workshop yours</div><h2 id="kit-heading">Your equipment kit</h2>
    <p class="kit-explainer">Add the lights you own and assign up to four to the lab. Each entry represents one physical light; add two entries if you have two of the same model. The lessons keep their example recipes.</p>
    <form class="kit-form">
      <div class="kit-start"><label>How many lights do you use?
        <select data-kit-count>${[0,1,2,3,4].map(n=>option(n,n===0?'0 flashes · daylight':n+' '+(n===1?'light':'lights'),kit.useCustom?Math.min(4,kit.lights.length):2)).join('')}</select></label>
        <button type="button" class="quiet" data-kit-action="start">Start a blank kit</button>
        <span class="small">Replaces this draft. Your saved kit stays until you choose Save kit.</span>
      </div>
      <label class="toggle"><input type="checkbox" data-kit-field="useCustom"${kit.useCustom?' checked':''}>Use my kit in the light lab</label>
      <p class="small">Names and rated output are descriptive. The lab still uses relative EV; it does not calculate exposure, compatibility or triggering from a model name or a watt-second/guide-number rating.</p>
      <div class="kit-assignments">${KIT_SLOTS.map(slot=>`<label class="kit-field">Source ${slot}<select data-kit-slot="${slot}">${option('','No light assigned',kit.assignments[slot])}${kit.lights.map(light=>option(light.id,light.name,kit.assignments[slot])).join('')}</select></label>`).join('')}</div>
      <p class="small">An unassigned source stays off in your kit. Assigning a light to a new source moves it out of its previous slot.</p>
      <div class="kit-workspace"><nav class="kit-inventory" aria-label="Equipment inventory">${kit.lights.map(light=>`<button type="button" class="kit-item${light.id===selected?.id?' active':''}" data-kit-action="select" data-kit-id="${esc(light.id)}" aria-pressed="${light.id===selected?.id}">${esc(light.name)}</button>`).join('')}<button type="button" class="quiet" data-kit-action="add"${kit.lights.length>=KIT_LIMITS.lights?' disabled':''}>Add light</button></nav>
      <section class="kit-detail" aria-label="Selected light details">${selected?`<h3>Edit this light</h3>
        <label class="kit-field">Name<input name="kit-name" data-kit-edit="name" type="text" maxlength="${KIT_LIMITS.name}" required value="${esc(selected.name)}"></label>
        <label class="kit-field">Type<input name="kit-type" data-kit-edit="type" type="text" maxlength="${KIT_LIMITS.type}" placeholder="Speedlight, monolight…" value="${esc(selected.type)}"></label>
        <label class="kit-field">Rated output / reference<input name="kit-output" data-kit-edit="output" type="text" maxlength="${KIT_LIMITS.output}" placeholder="For example: 200 Ws, or GN with ISO and zoom" value="${esc(selected.output)}"></label>
        <label class="kit-field">Notes<textarea name="kit-notes" data-kit-edit="notes" maxlength="${KIT_LIMITS.notes}" placeholder="Triggering, compatible modifiers, tested settings…">${esc(selected.notes)}</textarea></label>
        <button type="button" class="quiet" data-kit-action="remove">Remove this light</button>`:'<p class="empty">Your inventory is empty. Add a light to begin.</p>'}</section></div>
      <fieldset class="kit-mods">
        <legend>Your modifiers</legend>
        <p class="small">Match the two workshop softboxes to yours. Measure the front diffuser across its centre. For a single box, use the same size in both fields and practise one light at a time.</p>
        <div class="kit-boxes">${['box65','box80'].map((key,i)=>`<div>
          <label class="kit-field">Instead of ${i?'Lapgood 80 cm':'Godox S65T 65 cm'}
            <input type="text" data-kit-box="${key}" maxlength="100" placeholder="Your softbox name" value="${esc(mods[key].name)}"></label>
          <label class="kit-field">Diameter in cm<input type="number" min="10" max="240" step="1" required data-kit-cm="${key}" value="${mods[key].cm}"></label>
        </div>`).join('')}
        <label class="kit-field">Snoot on A · example SN-04<input type="text" data-kit-snoot="spot" maxlength="100" value="${esc(mods.spot)}" placeholder="Your snoot name"></label>
        <label class="kit-field">Snoot on B, C or D · example AK-R1<input type="text" data-kit-snoot="accent" maxlength="100" value="${esc(mods.accent)}" placeholder="Your snoot name"></label></div>
        <p class="small">With your kit on, new lab recipes use these diameters. Saved scenes keep their measurements. Snoot names are labels. Set beam spread in the lab after testing your own unit.</p>
      </fieldset>
      <div class="actions kit-actions"><button type="submit" class="primary">Save kit</button><a href="#lab" class="button quiet" data-kit-open hidden>Open light lab</a><button type="button" class="quiet" data-kit-action="reset">Reset example kit</button><button type="button" class="quiet" data-kit-action="export">Export kit</button><button type="button" class="quiet" data-kit-action="import">Import kit</button></div>
      <input type="file" data-kit-file accept="application/json,.json" hidden>
      <p class="kit-status small" role="status">Kit changes are saved in this browser when you select Save kit.</p>
    </form></section>`;
}

/** The host owns persistence. The editor keeps unsaved changes in a local draft. */
export function mountKitEditor(container,{getKit,onChange,onNotice=()=>{},returnLesson}){
  let draft=normalizeKit(getKit()),selectedId=draft.lights[0]?.id||'',disposed=false,isDirty=false;
  let original=JSON.stringify(draft);
  const status=text=>{const el=container.querySelector('.kit-status');if(el)el.textContent=text;};
  const dirty=()=>{isDirty=true;container.querySelector('[data-kit-open]').hidden=true;status('Unsaved changes. Select Save kit to apply them.');};
  const render=()=>{if(!disposed){container.innerHTML=kitEditorMarkup(draft,selectedId);if(isDirty)dirty();}};
  const selected=()=>draft.lights.find(light=>light.id===selectedId);
  function commit(kit,message){
    const next=normalizeKit(kit);
    const latest=JSON.stringify(normalizeKit(getKit()));
    if(original!==latest&&latest!==JSON.stringify(next)&&
        !confirm('Your kit changed in another tab. Replace that kit with this draft? Cancel to keep the saved kit.'))return;
    onChange(next);draft=next;isDirty=false;original=JSON.stringify(next);
    if(!draft.lights.some(light=>light.id===selectedId))selectedId=draft.lights[0]?.id||'';
    render();
    const link=container.querySelector('[data-kit-open]');
    if(returnLesson){
      link.href='#lesson/'+returnLesson.id;
      link.textContent='Return to '+returnLesson.title;
    }
    link.hidden=false;status(message);onNotice(message);
    link.focus({preventScroll:true});
    link.scrollIntoView({block:'nearest'});
  }
  function input(event){
    const target=event.target;
    if(target.dataset.kitField==='useCustom'){draft.useCustom=target.checked;dirty();}
    else if(target.matches('[data-kit-box],[data-kit-cm],[data-kit-snoot]')){
      const {kitBox,kitCm,kitSnoot}=target.dataset;
      draft.modifiers??=normalizeModifiers();
      if(kitBox)draft.modifiers[kitBox].name=target.value;
      if(kitCm)draft.modifiers[kitCm].cm=Number(target.value);
      if(kitSnoot)draft.modifiers[kitSnoot]=target.value;
      dirty();
    }
    else if(target.dataset.kitEdit){
      const light=selected();if(!light)return;
      light[target.dataset.kitEdit]=target.value;
      if(target.dataset.kitEdit==='name'){
        const label=target.value.trim()||'Unnamed light';
        container.querySelector('.kit-item.active').textContent=label;
        for(const option of container.querySelectorAll('[data-kit-slot] option')){
          if(option.value===light.id)option.textContent=label;
        }
      }
      dirty();
    }
  }
  function change(event){
    const target=event.target,slot=target.dataset.kitSlot;
    if(slot){
      try{
        normalizeKit(draft);
        const id=target.value;
        for(const other of KIT_SLOTS)if(other!==slot&&id&&draft.assignments[other]===id)draft.assignments[other]='';
        draft.assignments[slot]=id;render();dirty();
      }catch(error){target.value=draft.assignments[slot];status(error.message);onNotice(error.message);}
    }else if(target.hasAttribute('data-kit-file')){
      const file=target.files?.[0];if(!file)return;
      if(file.size>KIT_LIMITS.bytes){onNotice('The kit file is too large.');target.value='';return;}
      file.text().then(text=>{
        if(disposed)return;
        const incoming=parseKitJSON(text);
        if(isDirty&&!confirm('Replace your unsaved kit draft with the imported file?'))return;
        draft=incoming;selectedId=draft.lights[0]?.id||'';
        isDirty=true;render();
        const message='Imported '+draft.lights.length+' light'+(draft.lights.length===1?'':'s')+' as a draft. Review assignments, then choose Save kit to replace your saved kit.';
        status(message);onNotice(message);
      }).catch(error=>{if(!disposed){status(error.message||'Could not import that kit.');onNotice(error.message||'Could not import that kit.');}})
        .finally(()=>{if(!disposed)target.value='';});
    }
  }
  function click(event){
    const button=event.target.closest('[data-kit-action]');if(!button||!container.contains(button))return;
    const action=button.dataset.kitAction;
    if(action==='start'){
      draft=starterKit(Number(container.querySelector('[data-kit-count]').value));
      selectedId=draft.lights[0]?.id||'';render();dirty();
      container.querySelector('[data-kit-edit="name"]')?.select();return;
    }
    try{
      // Preserve draft fields before changing which inventory entry is displayed.
      if(action==='select'){normalizeKit(draft);selectedId=button.dataset.kitId;render();}
      else if(action==='add'){
        normalizeKit(draft);if(draft.lights.length>=KIT_LIMITS.lights)return;
        let n=1;while(draft.lights.some(light=>light.id===`light-${n}`))n++;
        selectedId=`light-${n}`;draft.lights.push({id:selectedId,name:`My light ${n}`,type:'',output:'',notes:''});render();dirty();
        container.querySelector('[data-kit-edit="name"]')?.focus();
      }else if(action==='remove'){
        draft.lights=draft.lights.filter(light=>light.id!==selectedId);
        for(const slot of KIT_SLOTS)if(draft.assignments[slot]===selectedId)draft.assignments[slot]='';
        selectedId=draft.lights[0]?.id||'';render();dirty();
      }else if(action==='reset'){draft=defaultKit();selectedId=draft.lights[0]?.id||'';render();dirty();}
      else if(action==='import')container.querySelector('[data-kit-file]').click();
      else if(action==='export'){
        const url=URL.createObjectURL(new Blob([serializeKit(draft)],{type:'application/json'}));
        const link=document.createElement('a');link.href=url;link.download='studio-equipment-kit.json';document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),1000);status(isDirty?'Kit exported. Unsaved edits still need Save kit to apply in this browser.':'Equipment kit exported.');
      }
    }catch(error){status(error.message||'Check the kit fields.');onNotice(error.message||'Check the kit fields.');}
  }
  function submit(event){event.preventDefault();try{commit(draft,draft.useCustom?'Your kit is active. Open a lesson or the light lab.':'Example kit active. Enable Use my kit to apply your own equipment.');}catch(error){status(error.message||'Could not save the kit.');onNotice(error.message||'Could not save the kit.');}}
  container.addEventListener('input',input);container.addEventListener('change',change);container.addEventListener('click',click);container.addEventListener('submit',submit);render();
  return {externalChange(){
    if(isDirty){status('Kit changed in another tab. Your draft is still here. Review it before saving.');return;}
    this.redraw();
    status('Kit updated from another tab.');
  },redraw(){draft=normalizeKit(getKit());original=JSON.stringify(draft);selectedId=draft.lights[0]?.id||'';isDirty=false;render();},destroy(){disposed=true;container.removeEventListener('input',input);container.removeEventListener('change',change);container.removeEventListener('click',click);container.removeEventListener('submit',submit);}};
}
