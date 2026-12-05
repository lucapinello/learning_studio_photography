// A second look should direct the eye before giving away any settings.
// Crops use a shared centre and scale for the reference and the live canvas.
const studies={
  '01':['Nose',50,57,2.8,'Trace the shadow down from the tip of the nose. A sideways tail means the light is off centre.'],
  '02':['Cheeks',50,51,2.1,'Find the boundary between the two halves of the face. Does it run down the bridge of the nose, or does light reach the far cheek?'],
  '03':['Nose',50,57,2.7,'Look for a narrow lit gap between the nose shadow and the darker cheek. Turn the light a little at a time.'],
  '04':['Cheeks',50,51,2.2,'Trace the lower eyelid on the darker side. Can you see a small island of light between two shadows?'],
  '05':['Shadow edge',50,56,2.7,'Compare the width of the transition from light to dark on the nose. A small source produces a short transition.'],
  '06':['Chin',50,72,2.3,'Read the shadow under the jaw. Can you brighten it without losing the shadow under the nose?'],
  '07':['Cheeks',50,50,2.1,'Keep the lit cheek steady and watch the other eye. Which source opens that shadow?'],
  '08':['Hair',50,39,1.65,'Trace the outside of the hair down to the ear. A narrow highlight there can come from behind the head.'],
  '09':['Wall',50,42,1.35,'Compare the centre and corners of the wall. Which light changes them without moving the nose shadow?'],
  '10':['Hair',50,39,1.65,'Compare the hairline with the colour of the forehead. Find the point where the warmer light ends.'],
  '11':['Face',50,28,2.3,'Cover the bright outline. Do you still see detail on the darker cheek? Work on those two areas separately.'],
  '12':['Hair',50,24,2.6,'Follow each edge down from the crown. Test one side at a time while watching the opposite outline.'],
  '13':['Hair',50,27,2.5,'Look at the blue beside each ear. Is it on the wall, the hair or both?'],
  '14':['Chin',50,39,3,'Compare the patch under the jaw with the forehead. Then return to the full view to check the top of the hair.'],
  '15':['Face',50,27,2.7,'Check which side of the nose is warmer. Then trace the cooler colour around the outside of the head.'],
  '16':['Eyes',50,27,3,'Start with the darker eyelid. Once you can read it, return to the whole portrait to match the hair and wall.'],
  '17':['Hair',50,27,2.7,'Compare the colour just inside the hairline with the colour just outside it. They come from different directions.'],
  '18':['Hair',50,27,2.4,'Compare the colours on the two ears. Keep the centre of the forehead neutral while you test each edge.'],
  '19':['Eyes',50,27,4.2,'Find the small reflections below the pupil centre. Then check the shadow under the chin and return to the full view for the wall.'],
  '20':['Face',50,28,2.5,'Read the colour on the shaded cheek first. Trace the warmer edge separately, then switch back to check the background.']
};
export function detailStudy(id){
  const [label,x,y,scale,clue]=studies[id];
  return {label,x,y,scale,clue};
}
export function solutionView(scene){
  return scene.lights.filter(l=>l.on&&Math.abs(l.x)<.06&&l.y<0).length>1?
    {mode:'3d',yaw:85,pitch:12}:{mode:'top'};
}
