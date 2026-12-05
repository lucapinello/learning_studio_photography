import {challengeScene,gels} from './challenges.js?v=0.8.1';
import {applyKitToScene,referenceLight} from './kit.js?v=0.7.54';
import {adaptStudio,fitChecks} from './studio-profiles.js?v=0.8.0';
import {lightingSheet} from './workshop-sheet.js?v=0.7.63';

// Work on a fresh reference so a setup check never changes scoring or the lab.
export function planChallenge(c,{profile,kit}={}){
  const reference=challengeScene(c);
  const notes=[];
  const requested={...reference,lights:reference.lights.map(l=>{
    const fitted=referenceLight(l,kit);
    if(l.on&&l.size!==fitted.size)notes.push(l.id+' uses your '+Math.round(fitted.size*100)+' cm softbox in place of the '+Math.round(l.size*100)+' cm reference.');
    return fitted;
  })};
  const adapted=profile?adaptStudio(requested,profile):{scene:requested,notes:[]};
  const scene=kit?applyKitToScene(adapted.scene,kit):adapted.scene;
  const issues=profile?fitChecks(adapted.scene,profile,scene):scene.lights
    .filter((light,i)=>light.kitMissing&&adapted.scene.lights[i].on)
    .map(l=>l.id+' needs a light assignment in Your kit.');
  return {scene,issues,notes:[...notes,...adapted.notes],profile};
}

export function challengeSheet(c,plan,mode){
  const sheet=lightingSheet(plan.scene,{
    title:'Portrait '+c.id+' · '+(mode==='attempt'?'Your attempt':c.answer+' · '+mode),
    pose:'Facing forward'
  });
  // The physical gel names are easier to use on set than display hex values.
  for(const row of sheet.rows){
    for(const [name,color] of Object.entries(gels))row[0]=row[0].replace('Gel '+color,name+' gel');
  }
  if(plan.issues.length)sheet.rows.unshift(['Check before shooting',...plan.issues]);
  if(plan.notes.length)sheet.rows.push(['Changes to the reference',...plan.notes]);
  if(mode!=='attempt')sheet.intro+=' · '+c.why;
  return sheet;
}
