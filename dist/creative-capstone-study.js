// The cover line is a fixed part of the example layout, added after rendering.
export const creativeCapstoneStudy = {
  labFocus: 'D', labShortcut: 'aimX', labView: 'portrait', labPose: 'neutral', labForm: 'feminine',
  labPreparation: 'The brief calls for a darker wall behind a white cover line on image left. Keep the hard light on the face. The sample lettering appears in the lesson illustrations.',
  studyBrief: {
    lookFor: 'Compare the wall immediately behind “STILL HERE” and then the lit cheek below the eye on image left. Which portrait gives the lettering more contrast while keeping the hard facial shadow?',
    change: 'In Full setup, keep the opening frame. With D selected, change Horizontal aim offset from 0.00 to +1.00 m and keep the second frame. Compare the same patch beside the cheek in both. In a real room, turn the background flash on its stand until its pool moves to image right.',
    keepFixed: 'Leave the camera, crop, exposure, pose and flashes A, B and C alone. Keep D on its stand at the same power, beam angle and aim height. Place the same white cover line in the same position on copies of your two frames.'
  },
  comparison: {
    title: 'Give the cover line a darker background',
    caption: 'The original white cover line stays in the same spot in both workshop portraits. Only D’s aim changes. Look at the tone behind the letters before checking the cheek, nose shadow and opposite wall.',
    images: [
      {src: './assets/lessons/editorial-cover-centre.webp', width: 400, height: 500, label: 'D aimed at the centre · 0.00 m', alt: 'White lettering on the lighter gray wall at image left. A crisp shadow crosses the face of the front-facing model with chestnut hair.'},
      {src: './assets/lessons/editorial-cover-right.webp', width: 400, height: 500, label: 'D aimed to image right · +1.00 m', alt: 'The same white lettering and face in the same crop. The wall behind the lettering is darker, while the cheek and nose shadow retain their shape.'}
    ]
  }
};
