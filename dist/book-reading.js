// Reading pointers and original practice prompts; no book text or images bundled.
export const bookCoverage = {
  sourceUrl: 'https://www.greensville.net/brian/photography/studiolighting.pdf',
  title: "Christopher Grey's Studio Lighting Techniques for Photography",
  publicationYear: 2010,
  editionContext: '2010 studio practice; digital-workflow advice needs context.',
  checkedOn: '2026-11-29',
  pageNumbering: 'Printed pages; PDF viewer page = printed page + 2.',
  pdfIndexOffset: 1,
  caveat: 'Use current camera instructions; fixed recovery limits and RAW deletion are not course rules.',
  note: 'Original practice prompts, linked reading only.'
};

export const bookStudies = [
  {id:'light-properties', topic:'Light qualities', pageRange:'11–19', pageStart:11, pageEnd:19, lessonId:'shadow-direction', exercise:'Change one lighting property; describe what changed.', realStudioOnly:false},
  {id:'modifier-choices', topic:'Modifier choices', pageRange:'20–25', pageStart:20, pageEnd:25, lessonId:'know-your-lights', exercise:'Check which modifiers fit each actual light.', realStudioOnly:true},
  {id:'softbox-distance', topic:'Softbox distance', pageRange:'26–33', pageStart:26, pageEnd:33, lessonId:'relative-size', exercise:'Match face brightness; compare close and distant softboxes.', realStudioOnly:false},
  {id:'background-patterns', topic:'Background patterns', pageRange:'39–49', pageStart:39, pageEnd:49, lessonId:'narrow-beams', exercise:'Move the wall patch; compare separation behind each cheek.', realStudioOnly:false},
  {id:'hair-separation', topic:'Hair separation', pageRange:'50–56', pageStart:50, pageEnd:56, lessonId:'third-light', exercise:'Change pose; check accent spill before raising output.', realStudioOnly:false},
  {id:'meter-placement', topic:'Meter placement', pageRange:'57–62', pageStart:57, pageEnd:62, lessonId:'exposure-control', exercise:'Compare meter readings with test photographs.', realStudioOnly:true},
  {id:'close-source-falloff', topic:'Close-source falloff', pageRange:'63–64', pageStart:63, pageEnd:64, lessonId:'distance-falloff', exercise:'Preserve face brightness while comparing background tone.', realStudioOnly:false},
  {id:'feathered-coverage', topic:'Feathered coverage', pageRange:'65–68', pageStart:65, pageEnd:68, lessonId:'feathering', exercise:'Keep the stand fixed; compare brightness across two targets.', realStudioOnly:true},
  {id:'nose-shadow', topic:'Nose-shadow control', pageRange:'74–75', pageStart:74, pageEnd:75, lessonId:'classic-shaping', exercise:'Turn the head; trace the nose shadow.', realStudioOnly:false},
  {id:'bright-backgrounds', topic:'Bright backgrounds', pageRange:'83–88', pageStart:83, pageEnd:88, lessonId:'high-key', exercise:'Raise background output slowly; watch contrast at subject edges.', realStudioOnly:true},
  {id:'dark-backgrounds', topic:'Dark backgrounds', pageRange:'89–92', pageStart:89, pageEnd:92, lessonId:'low-key', exercise:'Reduce wall spill while maintaining face exposure.', realStudioOnly:false},
  {id:'body-contour', topic:'Body contour', pageRange:'97–100', pageStart:97, pageEnd:100, lessonId:'face-body-contours', exercise:'Compare front and side lighting with pose fixed.', realStudioOnly:false},
  {id:'pose-iteration', topic:'Pose iteration', pageRange:'112–116', pageStart:112, pageEnd:116, lessonId:'posing-and-light', exercise:'Change one gesture; compare expression, contour, and shadow.', realStudioOnly:true}
];
