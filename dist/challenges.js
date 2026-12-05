// Angles are measured around the sitter from the camera. Distances are in metres.
export const modifiers = {
  small: ['65 cm softbox', 'softbox', .65, 100],
  large: ['80 cm softbox', 'softbox', .8, 100],
  bare: ['Bare flash', 'bare', .07, 70],
  snoot: ['Snoot', 'snoot', .06, 24]
};
export const gels = {White:'#ffffff',Blue:'#508cff',Amber:'#ff9944',Rose:'#ff5279'};
export const aims = {Face:[0,0,1.25],Hair:[.04,.02,1.37],Backdrop:[0,1.8,1.25]};
export const stages = ['Read the key','Balance two lights','Separate three planes','Direct four lights'];
export const fields = ['angle','height','distance','ev','shape','aim','gel'];
export function source(angle=0,height=1.3,distance=1.2,ev=-1,shape='small',aim='Face',gel='White'){
  return {angle,height,distance,ev,shape,aim,gel,on:true};
}
const key=source(-45,1.7,1.1,0), fill=source(25,1.3,1.4,-2,'large');
const rim=source(130,1.7,1,-1,'bare','Hair'), spot=source(-150,1.1,1,-1,'snoot','Backdrop');
const rows=[
  ['Butterfly','Split','Loop','Find the shadow directly below the nose.','Raise a centered softbox to move the shadow down while keeping both cheeks bright.',source(0,2,1.1,0)],
  ['Split','Butterfly','Loop','Compare the brightness of the two cheeks.','Place the light beside the face on camera left. A low lateral key leaves the far cheek dark.',source(-90,1.5,1.1,0)],
  ['Loop','Split','Butterfly','Follow the small nose shadow toward the cheek.','A slightly raised key on camera right casts a short shadow to the left, clear of the cheek shadow.',source(30,1.7,1.1,0)],
  ['Rembrandt','Butterfly','Split','Look for light under the eye on the shadow side.','A high, angled key on the left lets the nose and cheek shadows meet around a patch of light.',source(-60,1.8,1.2,0)],
  ['Hard side light','Soft frontal light','Backlight','Inspect the edge of the nose shadow.','A small bare head produces a much sharper transition than either softbox. Move it to camera right.',source(65,1.6,1.3,0,'bare')],
  ['Clamshell','Cross light','Hair accent','Look for fill beneath the chin.','Stack two softboxes near the camera axis. Keep the lower one weaker to preserve the direction of the upper key.',source(0,2,1.1,0),source(0,.7,1,-2,'large')],
  ['Key and fill','Two rims','Key and background','Look for detail inside the darker cheek.','Use a left key and a weaker, broad fill from the opposite side. The second light controls contrast.',key,fill],
  ['Key and rim','Clamshell','Two frontal lights','Find the narrow highlight on the outer contour.','Put a small source behind the sitter on the right and aim at the hair. Keep the left key dominant.',key,rim],
  ['Background spot','Cross light','Underlighting','Study the wall independently of the face.','Aim a snoot at the wall from behind the sitter. Its pool of light adds depth without lifting every facial shadow.',source(40,1.7,1.2,0),spot],
  ['Warm edge','Blue background','Clamshell','Compare the color of the edge with the center of the face.','Use a neutral softbox on the right and an amber bare flash behind the left shoulder.',source(35,1.8,1.2,0),source(-125,1.7,1,-1,'bare','Hair','Amber')],
  ['Three-point portrait','Double rim','Two background lights','Look for a readable shadow cheek and a bright outline.','Balance a left key, weaker right fill and a rear hair light. The latter separates the head from the wall.',key,fill,rim],
  ['Double rim','Clamshell with fill','Single rim with fill','Check both outside edges of the head.','Two rear lights outline the sitter. Keep a broad axial key weaker for a darker center.',source(0,1.6,1.3,-1,'large'),{...rim,ev:1},source(-130,1.7,1,1,'bare','Hair')],
  ['Cool background','Cool fill','Warm key','Where does the blue stop?','Aim a blue flash toward the wall. A neutral key and fill leave the skin relatively warm.',key,fill,source(150,1.2,1,-1,'bare','Backdrop','Blue')],
  ['Clamshell and hair','Two rims and key','Key and two wall lights','Trace the shadow underneath the jaw and inspect the crown.','Combine high and low frontal softboxes with a small rear light aimed at the hair.',source(0,2,1.1,0),source(0,.7,1,-2,'large'),rim],
  ['Warm key, cool rim','Cool key, warm rim','Neutral key, warm fill','Compare the bridge of the nose to the edge of the hair.','Color the broad left key amber and the rear right light blue. An unfiltered fill keeps shadows open.',{...key,gel:'Amber'},fill,{...rim,gel:'Blue'}],
  ['Key, fill, rim and spot','Double rim and fill','Two wall lights and fill','Read the cheek contrast, hair and bright center of the wall separately.','Start with a key and fill. Add a rear edge light, then use a snoot for the wall behind the sitter.',key,fill,rim,spot],
  ['Warm wall, cool rim','Cool wall, warm rim','Warm key, cool fill','Compare the hair outline with the field behind it.','Keep both front boxes neutral. Use blue on the hair from the right and amber on the wall from the left.',key,fill,{...rim,gel:'Blue'},{...spot,gel:'Amber',shape:'bare'}],
  ['Two colored rims','Colored key and fill','Two colored wall lights','Look for a different hue along each contour.','A neutral key and fill hold the skin tone. Put blue and rose lights behind opposite shoulders.',source(-30,1.8,1.2,0),fill,{...rim,gel:'Blue',ev:1},source(-130,1.7,1,1,'bare','Hair','Rose')],
  ['Clamshell with rim and spot','Two rims with wall wash','Two keys and two fills','Inspect the lower catchlight and the pool of light behind the head.','Stack the softboxes in front, separate the hair with a right rim and focus a colored spot on the wall.',source(0,2,1.1,0),source(0,.7,1,-2,'large'),rim,{...spot,gel:'Blue'}],
  ['Cool fill, warm rim','Warm fill, cool rim','Cool key, warm wall','Read the shadow cheek, then the halo and backdrop.','Set a neutral key on the right, a blue fill on the left, a warm rear accent on the left and a neutral wall spot on the right.',source(50,1.8,1.1,0),source(-25,1.3,1.4,-2,'large','Face','Blue'),{...rim,angle:-130,gel:'Amber'},{...spot,angle:150}]
];
export const challenges=rows.map(([answer,b,c,hint,why,...lights],i)=>{
  const options=[answer,b,c];
  const shift=[1,0,2,2,0,1,2,1,0,2,1,0,0,2,1,2,0,1,1,2][i];
  return {id:String(i+1).padStart(2,'0'),stage:Math.floor(i/5),male:i%2===1,
    answer,options:[...options.slice(shift),...options.slice(0,shift)],hint,why,lights};
});
export function startingLights(){
  return [0,45,-60,110].map((a,i)=>({...source(a),on:i===0}));
}
export function challengeScene(challenge,lights=challenge.lights){
  return {view:challenge.stage<2?'detail':'portrait',camera:{iso:100,aperture:5.6,shutter:160},
    subject:{form:challenge.male?'masculine':'feminine',pose:'neutral',hair:'sculpted',hairTone:challenge.male?'chestnut':'light'},
    background:.18,ambient:0,lights:startingLights().map((fallback,i)=>{
      const l=lights[i]??{...fallback,on:false}, a=l.angle*Math.PI/180;
      const [,modifier,size,beam]=modifiers[l.shape];
      return {id:'ABCD'[i],name:'Light '+'ABCD'[i],role:'Light '+'ABCD'[i],on:l.on,
        x:Math.sin(a)*l.distance,y:-Math.cos(a)*l.distance,z:l.height,ev:l.ev,
        modifier,size,beam,grid:false,target:[...aims[l.aim]],gel:gels[l.gel]};
    })};
}
// Match by contribution, independent of light letters. Count missing and extra lights.
function similarity(a,b){
  const delta=Math.abs(a.angle-b.angle)%360;
  const fit=(n,span)=>Math.max(0,1-Math.abs(n)/span);
  // A reversed light or a beam aimed away from the subject cannot earn
  // most of the points just by having the right accessory and power.
  const direction=fit(Math.min(delta,360-delta),100);
  const height=fit(a.height-b.height,.9);
  const geometry=(.15+.85*direction)*(.45+.55*height)*(a.aim===b.aim?1:.35);
  return geometry*(35+15*fit(a.distance-b.distance,1)+20*fit(a.ev-b.ev,3)
    +15*(a.shape===b.shape)+15*(a.gel===b.gel));
}
export function scoreChallenge(challenge,attempt,answer){
  const actual=attempt.filter(l=>l.on),expected=challenge.lights;
  function best([first,...rest],available){
    if(!first||!available.length)return 0;
    return Math.max(...available.map((l,i)=>similarity(first,l)+best(rest,available.filter((_,j)=>j!==i))));
  }
  const matched=best(actual,expected)/Math.max(actual.length,expected.length);
  return (matched===100?85:Math.min(84,Math.round(.85*matched)))+(answer===challenge.answer?15:0);
}
