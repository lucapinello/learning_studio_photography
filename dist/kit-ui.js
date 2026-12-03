import {defaultKit,normalizeKit,serializeKit,parseKitJSON,KIT_SLOTS,KIT_LIMITS} from './kit.js?v=0.7.46';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(id,name,current)=>`<option value="${esc(id)}"${id===current?' selected':''}>${esc(name)}</option>`;

/** Exported to verify that imported names and notes stay inert in every field. */
export function kitEditorMarkup(input,selectedId){
  const kit=normalizeKit(input),selected=kit.lights.find(light=>light.id===selectedId)||kit.lights[0];
  return `<section class="kit-editor" aria-labelledby="kit-heading">
    <div class="eyebrow">Make the workshop yours</div><h2 id="kit-heading">Your equipment kit</h2>
    <p class="kit-explainer">Add the lights you own and assign up to four to the lab. Each entry represents one physical light; add two entries if you have two of the same model. The lessons keep their example recipes.</p>
    <form class="kit-form">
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
      <div class="actions kit-actions"><button type="submit" class="primary">Save kit</button><button type="button" class="quiet" data-kit-action="reset">Reset example kit</button><button type="button" class="quiet" data-kit-action="export">Export kit</button><button type="button" class="quiet" data-kit-action="import">Import kit</button></div>
      <input type="file" data-kit-file accept="application/json,.json" hidden>
      <p class="kit-status small" role="status">Kit changes are saved in this browser when you select Save kit.</p>
    </form></section>`;
}

/** The host owns persistence. The editor keeps unsaved changes in a local draft. */
export function mountKitEditor(container,{getKit,onChange,onNotice=()=>{}}){
  let draft=normalizeKit(getKit()),selectedId=draft.lights[0]?.id||'',disposed=false,isDirty=false;
  const status=text=>{const el=container.querySelector('.kit-status');if(el)el.textContent=text;};
  const dirty=()=>{isDirty=true;status('Unsaved changes. Select Save kit to apply them.');};
  const render=()=>{if(!disposed){container.innerHTML=kitEditorMarkup(draft,selectedId);if(isDirty)dirty();}};
  const selected=()=>draft.lights.find(light=>light.id===selectedId);
  function commit(kit,message){
    const next=normalizeKit(kit);onChange(next);draft=next;isDirty=false;
    if(!draft.lights.some(light=>light.id===selectedId))selectedId=draft.lights[0]?.id||'';
    render();status(message);onNotice(message);
  }
  function input(event){
    const target=event.target;
    if(target.dataset.kitField==='useCustom'){draft.useCustom=target.checked;dirty();}
    else if(target.dataset.kitEdit){const light=selected();if(light){light[target.dataset.kitEdit]=target.value;dirty();}}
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
        commit(parseKitJSON(text),'Kit imported. Review the source assignments before opening the lab.');
      }).catch(error=>{if(!disposed){status(error.message||'Could not import that kit.');onNotice(error.message||'Could not import that kit.');}})
        .finally(()=>{if(!disposed)target.value='';});
    }
  }
  function click(event){
    const button=event.target.closest('[data-kit-action]');if(!button||!container.contains(button))return;
    const action=button.dataset.kitAction;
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
  function submit(event){event.preventDefault();try{commit(draft,'Equipment kit saved.');}catch(error){status(error.message||'Could not save the kit.');onNotice(error.message||'Could not save the kit.');}}
  container.addEventListener('input',input);container.addEventListener('change',change);container.addEventListener('click',click);container.addEventListener('submit',submit);render();
  return {redraw(){draft=normalizeKit(getKit());selectedId=draft.lights[0]?.id||'';isDirty=false;render();},destroy(){disposed=true;container.removeEventListener('input',input);container.removeEventListener('change',change);container.removeEventListener('click',click);container.removeEventListener('submit',submit);}};
}
