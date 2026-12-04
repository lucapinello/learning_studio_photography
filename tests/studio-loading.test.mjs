import test from 'node:test';
import assert from 'node:assert/strict';
import {allowBackgroundModel,paintLoader,transferLabel} from '../dist/studio-loading.js';

test('background downloads respect reported data saving and slow connections',()=>{
 for(const effectiveType of ['slow-2g','2g','3g'])assert.equal(allowBackgroundModel({effectiveType}),false);
 assert.equal(allowBackgroundModel({effectiveType:'4g',saveData:true}),false);
 assert.equal(allowBackgroundModel({effectiveType:'4g'}),true);
 assert.equal(allowBackgroundModel(undefined),true);
});

test('portrait progress separates transfer, scene preparation and rendering',()=>{
 const bar={removeAttribute(){delete this.value;}},title={},detail={};
 const overlay={querySelector:s=>s==='progress'?bar:s==='strong'?title:detail};
 const draw=(message,state)=>paintLoader(overlay,message,state);
 draw('Loading detailed portrait…');assert.match(title.textContent,/1 of 3/);
 draw('Loading detailed model…',{phase:'download',loaded:1300000,total:5200000});
 assert.equal(bar.value,.25);assert.equal(detail.textContent,'1.3 of 5.2 MB · 25%');
 draw('Loading detailed model…',{phase:'download',loaded:1300000,total:null});
 assert.equal(bar.value,undefined);assert.equal(detail.textContent,'1.3 MB received');
 assert.match(transferLabel({phase:'fallback'}),/original/);
 draw('Loading detailed model…',{phase:'unpacking'});
 assert.match(title.textContent,/2 of 3/);assert.match(detail.textContent,/Unpacking/);
 draw('Preparing detailed shadows · 42%',{phase:'ready'});
 assert.equal(bar.value,.42);assert.match(detail.textContent,/shadows · 42%/);
 draw('Rendering detailed portrait…',{phase:'ready'});
 assert.match(title.textContent,/3 of 3/);assert.equal(bar.value,undefined);
 draw('Rendering detailed model · 25%',{phase:'ready'});assert.equal(bar.value,.25);
});
