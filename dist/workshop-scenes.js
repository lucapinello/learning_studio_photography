// The first frame is the working reference. The second shows one change.
// The same plan feeds the lab, the stand notes and the offline renderer.
const camera = (distance, height, x=0) => ({
  focalLength:85, position:[0,-distance,height], target:[x,0,height]
});
function scene(id,presetId,lights,form,labPose,labCamera,labFocus,labShortcut,revision,extra={}) {
  return {id,presetId,labStartingFlashes:[...lights],lightCount:lights.length,
    labForm:form==='F'?'feminine':'masculine', labPose, labView:'portrait',
    labCamera,labFocus,labShortcut,revision,...extra};
}
export const workshopScenes = [
  scene('corporate-headshot','soft-loop','AB','M','three-quarter',camera(1.32,1.18),'B','without',{off:'B'}),
  scene('dramatic-monochrome','single-rembrandt','A','F','neutral',camera(1.18,1.19),'A','azimuth',{angle:-84},
    {labBackground:.04,labLights:[{id:'A',x:-.93,y:-.62,z:1.62}],monochrome:true}),
  scene('beauty-campaign','clamshell','AB','F','head-tilt',camera(1.12,1.21),'B','ev',{ev:-.3},
    {labLights:[{id:'B',ev:-2.5}]}),
  scene('cinematic-portrait','color-edge','AB','F','three-quarter-turn-back',camera(1.7,1.13,-.085),'B','without',{off:'B'},
    {labBackground:.055,labLights:[{id:'B',ev:-.9,target:[.08,0,1.26]}]}),
  scene('environmental-portrait','single-light','A','F','hand-hip',{...camera(2.70,1,.16),shutter:200},'A','shutter',{shutter:60},
    {labWindows:{wall:'back',offset:.83,width:.64,windowHeight:1.05,height:1.07,ev:-2.9},labLights:[{id:'A',x:.78,y:-1.12,z:1.65,ev:0}]}),
  scene('fine-art-profile','single-light','A','M','side-profile',camera(1.75,1.14,-.09),'A','azimuth',{angle:-55},
    {labBackground:.055,labLights:[{id:'A',x:-1.08,y:.30,z:1.55,grid:true}]}),
  scene('editorial-fashion','hard-editorial','ABCD','F','hand-hip',camera(2.84,.975),'A','without',{off:'A'}),
  scene('window-light-portrait','single-light','','F','three-quarter-turn-back',{...camera(1.62,1.14),shutter:80},undefined,'pose',{pose:'three-quarter'},
    {labWindows:{ev:1}}),
  scene('gel-portrait','color-four','ABC','M','neutral',camera(1.6,1.14),'C','ev',{ev:0},
    {labLights:[{id:'C',ev:-2.6},{id:'B',x:.52,ev:-.1}]}),
  scene('linkedin-portrait','single-light','A','F','three-quarter-turn-back',camera(1.28,1.185),'A','azimuth',{angle:-78},
    {labLights:[{id:'A',x:-.53,y:-1,z:1.58,size:.8}]}),
  scene('musician-portrait','low-key','AD','M','chin-down',camera(1.85,1.12,.05),'D','without',{off:'D'},
    {labLights:[{id:'D',target:[.11,0,1.25],ev:-.8}]}),
  scene('commercial-high-key','high-key','ABCD','F','neutral',camera(1.68,1.13),'D','without',{off:'D'},
    {labLights:[{id:'C',ev:.7},{id:'D',ev:.7}]})
];
