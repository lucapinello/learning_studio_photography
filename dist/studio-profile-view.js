import {normalizeRoom} from './room.js';
import {storageKey,readProfiles,normalizeProfile,fitChecks} from './studio-profiles.js?v=1.0.4';

export function loadStudios(){
  try{return readProfiles(localStorage.getItem(storageKey));}catch{return readProfiles(null);}
}

export function mountProfiles(root,{store,active,getScene,apply,notice,esc}){
  const $=selector=>root.querySelector(selector);
  const number=(key,label,value,min,max,step='any')=>`<label>${label}<input type="number" required name="${key}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const pair=(...items)=>'<div class="studio-pair">'+items.join('')+'</div>';
  // The visible indices belong to this form, even if another tab changes the list.
  const displayed=store.profiles;
  const current=getScene();
  const p=active||normalizeProfile({...current,name:''});
  root.innerHTML=`<details class="profile"><summary>My Studio${active?' · '+esc(active.name):''}</summary>
    <form>
    ${store.profiles.length?`<label>Saved studios<select name="choose">${store.profiles.map((s,i)=>`<option value="${i}" ${s.name===store.active?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
      <div class="studio-buttons"><button type="button" data-use>Load</button><button type="button" class="quiet" data-delete>Delete</button>${store.active?'<button type="button" class="quiet" data-off>Turn off</button>':''}</div>`:''}
    <p class="small">Set the room and windows below, then choose a material in Backdrop. Save to use them for new lessons with <a href="#equipment">Your kit</a>.</p>
    <label>Studio name<input required maxlength="40" name="studioName" placeholder="Living room" value="${esc(p.name)}"></label>
    <details><summary>Backdrop size &amp; tint</summary>
      ${pair(number('width','Width (m)',p.width,.3,12),number('height','Height (m)',p.height,.3,6))}
      <label>Tint<input type="color" name="tint" value="${esc(current.backdrop?.tint||'#ffffff')}"></label>
      <p class="small">Size guides the plan and framing check. The portrait fills the wall.</p>
    </details>
    <details><summary>Stands &amp; booms</summary>
      ${pair(number('stands','Count',p.stands,0,4,1),number('maxHeight','Max height (m)',p.maxHeight,.5,4.5))}
      ${number('diameter','Footprint diameter (m)',p.diameter,.2,2)}
      <details><summary>Boom offsets</summary><p class="small">From head to stand, 0° toward the camera, 90° right. Leave reach at zero for an upright stand.</p>
      ${[...'ABCD'].map(id=>pair(number(id+'reach',id+' reach (m)',p.booms[id].reach,0,2),number(id+'angle','Angle (°)',p.booms[id].angle,-180,180))).join('')}</details>
    </details>
    <details><summary>Doors &amp; furniture</summary>
      <p class="small">Metres from the sitter. Positive X is right, positive Y is toward the backdrop. Door offsets start at the wall center. Allow a square for the door swing.</p>
      <div data-zones></div><div class="studio-buttons"><button class="quiet" type="button" data-add="door">+ Door</button><button class="quiet" type="button" data-add="furniture">+ Furniture</button></div>
    </details>
    <p data-dimensions></p>
    <button type="submit">Save &amp; use</button>
    <p class="small">Saved on this browser. A new name creates a copy. Loading a studio adjusts the current setup.</p>
    </form></details>`;
  const form=$('form'),value=k=>form.elements.namedItem(k).value,n=k=>Number(value(k));
  let serial=0;
  function addZone(z){
    if($('[data-zones]').children.length>=8){notice('Up to eight floor areas per studio.');return;}
    const id='z'+serial++,door=z.kind==='door';
    const el=document.createElement('div');el.dataset.zone=id;el.dataset.kind=z.kind;
    el.innerHTML=`<strong>${door?'Door':'Furniture'}</strong>
      ${door?`<label>Wall<select name="${id}wall">${['left','right','front','back'].map(w=>`<option ${z.wall===w?'selected':''}>${w}</option>`).join('')}</select></label>
      ${pair(number(id+'offset','Offset',z.offset,-5,5),number(id+'width','Width',z.width,.3,3))}`:
      pair(number(id+'x','Center X',z.x,-5,5),number(id+'y','Center Y',z.y,-10,10),number(id+'width','Width',z.width,.1,10),number(id+'depth','Depth',z.depth,.1,10))}
      <button class="quiet" type="button" data-remove>Remove ${door?'door':'furniture'}</button>`;
    $('[data-zones]').append(el);
  }
  p.zones.forEach(addZone);
  function save(profiles,name,message){
    try{localStorage.setItem(storageKey,JSON.stringify({profiles,active:name}));}
    catch{notice('Could not save this studio. Check browser storage.');return;}
    store.profiles=profiles;store.active=name;
    const count=apply(profiles.find(s=>s.name===name)||null);
    notice(message+(count?' '+count+' fit warning'+(count===1?'':'s')+' below the plan.':''));
  }
  form.onclick=e=>{
    const b=e.target.closest('button[type="button"]');if(!b)return;
    if(b.dataset.add){addZone(normalizeProfile({zones:[{kind:b.dataset.add}]}).zones[0]);return;}
    if(b.hasAttribute('data-remove')){b.parentElement.remove();return;}
    const chosen=displayed[n('choose')];
    const latest=loadStudios();
    const found=latest.profiles.find(s=>s.name===chosen?.name);
    if(b.hasAttribute('data-off')){
      save(latest.profiles,'','Studio off. New lessons use the workshop room.');
      return;
    }
    if(!found){notice('This studio was removed in another tab. Reopen the lab to refresh.');return;}
    if(b.hasAttribute('data-use'))save(latest.profiles,found.name,'Loaded '+chosen.name+'.');
    if(b.hasAttribute('data-delete')&&JSON.stringify(found)!==JSON.stringify(chosen)){
      notice('This studio changed in another tab. Load it before deleting.');return;
    }
    if(b.hasAttribute('data-delete')&&confirm('Delete studio “'+chosen.name+'” from this browser?')){
      save(latest.profiles.filter(s=>s!==found),latest.active===found.name?'':latest.active,'Studio deleted.');
    }
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const name=value('studioName').trim();
    if(!name){notice('Enter a studio name.');return;}
    const {profiles}=loadStudios();
    const existing=profiles.find(s=>s.name===name);
    const original=active?.name===name?active:displayed.find(s=>s.name===name);
    const stale=JSON.stringify(original)!==JSON.stringify(existing);
    if(!existing&&profiles.length>=12){notice('Up to twelve studios. Delete one to make room.');return;}
    if(stale&&!confirm('“'+name+'” changed in another tab. Replace it with this draft? Cancel to keep both by saving under a new name.'))return;
    if(!stale&&existing&&active?.name!==name&&!confirm('Replace saved studio “'+name+'”?'))return;
    const scene=getScene();
    const zones=Array.from(root.querySelectorAll('[data-zone]'),el=>{
      const {zone:id,kind}=el.dataset;
      return {kind,width:n(id+'width'),...(kind==='door'?{wall:value(id+'wall'),offset:n(id+'offset')}:{x:n(id+'x'),y:n(id+'y'),depth:n(id+'depth')})};
    });
    const booms=Object.fromEntries([...'ABCD'].map(id=>[id,{reach:n(id+'reach'),angle:n(id+'angle')}]));
    const tint=value('tint');
    const profile=normalizeProfile({...scene,name,width:n('width'),height:n('height'),stands:n('stands'),
      maxHeight:n('maxHeight'),diameter:n('diameter'),booms,zones,backdrop:{...scene.backdrop,tint},
      backdropPreset:tint===(scene.backdrop?.tint||'#ffffff')?scene.backdropPreset:'custom'});
    save([...profiles.filter(s=>s!==existing),profile],name,'Saved '+name+' in this browser.');
  };
}

export function showDimensions(root,scene){
  const {width,depth,height}=normalizeRoom(scene.room);
  const count=scene.windows?.length||0;
  const text=width+' × '+depth+' × '+height+' m · '+count+' window'+(count===1?'':'s');
  const field=root.querySelector('[data-dimensions]');
  if(field.textContent!==text)field.textContent=text;
}

export function showFit(root,scene,kitScene,profile,notes,esc){
  const issues=fitChecks(scene,profile||normalizeProfile({room:scene.room}),kitScene)
    .filter(s=>profile||/camera|stand overlaps|enters the frame/i.test(s));
  root.hidden=!profile&&!issues.length;if(root.hidden)return;
  const title=(profile?.name||'On location')+' · '+(issues.length?issues.length+' fit warning'+(issues.length===1?'':'s'):notes.length?'Setup adjusted':'Fit checked');
  root.classList.toggle('warning',issues.length>0);
  const markup=`<summary>${esc(title)}</summary>${[...issues,...notes].map(s=>'<p>'+esc(s)+'</p>').join('')}
    <p>Approximate floor and framing checks. The preview hides equipment. Verify clearances on site. When stands overlap, try offsetting the base with a rated, counterweighted boom.</p>
    <button class="quiet" data-edit-profile>Edit My Studio</button>`;
  if(root.lastMarkup!==markup){root.innerHTML=markup;root.lastMarkup=markup;}
}
