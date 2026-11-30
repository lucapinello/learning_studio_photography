// Further portrait studies from primary education publishers and photographers.
// Summaries and experiments are original; photographs and videos remain at their sources.
// Reviewed means the public written material was read, not that a video was watched.
// Review date follows the learner's America/New_York timezone.
const checkedOn = '2026-11-29';

export const portraitReadingList = [
  {
    id: 'profoto-short-lighting', title: 'How to create short lighting',
    url: 'https://www.profoto.com/us/en/still-photography/tips-tricks/how-to-create-short-lighting',
    provider: 'Profoto', author: 'Hannah Couzens / Profoto',
    topic: 'Short lighting and camera position', level: 'Beginner',
    takeaway: 'Short lighting illuminates the side of the face turned farther from the camera. The relationship between head, key, and camera matters more than a fixed stand angle.',
    exercise: 'Keep the head and key fixed, then move the camera around the face and compare the visible lit cheek. Reset the camera and change only the head angle for a second comparison.',
    lessonId: 'classic-shaping', lessonIds: ['classic-shaping', 'camera-perspective', 'posing-and-light'], fit: 'Adaptable',
    kitNote: 'Use either existing softbox for the key. The source adds a reflector for fill; that is extra equipment. A weak second softbox can test the fill role but has a different geometry.',
    format: 'Article with portrait and setup diagram', verified: 'reviewed', checkedOn
  },
  {
    id: 'profoto-broad-lighting', title: 'How to create broad lighting',
    url: 'https://www.profoto.com/gb/en/still-photography/tips-tricks/how-to-create-broad-lighting/ImportedBlogPage',
    provider: 'Profoto', author: 'Hannah Couzens / Profoto',
    topic: 'Broad lighting and visible facial shape', level: 'Beginner',
    takeaway: 'Broad lighting illuminates the larger camera-visible side of a turned face. Compare it with short lighting to choose which planes and shadows support the intended portrait.',
    exercise: 'Make broad- and short-lit portraits while matching the brightness of the lit cheek. Describe the change in visible facial planes without treating either pattern as universally flattering.',
    lessonId: 'face-body-contours', lessonIds: ['face-body-contours', 'classic-shaping', 'camera-perspective'], fit: 'Adaptable',
    kitNote: 'Your softbox can demonstrate the head-key-camera relationship. The article uses a hard reflector; changing to your softbox changes shadow transitions and will not reproduce that modifier exactly.',
    format: 'Article with portrait and setup diagram', verified: 'reviewed', checkedOn
  },
  {
    id: 'profoto-checkerboard-feathering', title: 'How to create checkerboard lighting',
    url: 'https://www.profoto.com/nl/en/still-photography/tips-tricks/dramatic-portraits-with-checkerboard-lighting/',
    provider: 'Profoto', author: 'Lindsay Adler / Profoto',
    topic: 'Feathering for face-background separation', level: 'Intermediate',
    takeaway: 'A brighter face against a darker background, and a shadowed face against a brighter background, can create separation without a strong rim. Feathering helps distribute light deliberately between subject and backdrop.',
    exercise: 'Fix the camera and head, aim the key across the face, and compare the two sides of the background. Add a restrained background light only if the intended separation needs it.',
    lessonId: 'feathering', lessonIds: ['feathering', 'four-light-separation', 'low-key'], fit: 'Adaptable',
    kitNote: 'Either softbox can demonstrate feathering. The source uses a larger umbrella and optional black flags or V-flats; those are extra equipment and are not scene objects in the lab. Written steps were reviewed; the embedded video was not watched.',
    format: 'Video article with written steps', verified: 'reviewed', checkedOn
  },
  {
    id: 'broncolor-editorial-falloff', title: 'Editorial portrait shoot',
    url: 'https://broncolor.swiss/news/editorial-portrait-shoot',
    provider: 'broncolor', author: 'broncolor education',
    topic: 'Consistent portrait series and body coverage', level: 'Intermediate',
    takeaway: 'A coherent portrait series can keep the same soft-light character while adapting source aim and distance for tighter or wider framing. Moving a source farther away can reduce brightness differences across the body.',
    exercise: 'Make a tight portrait, then an upper-body portrait with the key farther away. Match face brightness and compare the torso falloff and shadow transitions before adding another light.',
    lessonId: 'distance-falloff', lessonIds: ['distance-falloff', 'feathering', 'face-body-contours'], fit: 'Adaptable',
    kitNote: 'The source uses a 150 cm octabox. Your 65 cm and 80 cm boxes demonstrate the distance comparison but do not provide identical apparent size or coverage at the same distance. The optional reflector and overhead support are additional equipment.',
    format: 'Article with portrait series and setup description', verified: 'reviewed', checkedOn
  },
  {
    id: 'tangents-compact-home-studio', title: 'Home studio – portrait lighting setup in limited space',
    url: 'https://neilvn.com/tangents/home-studio-portrait-setup-limited-space/',
    provider: 'Tangents', author: 'Neil van Niekerk',
    topic: 'Three purposeful lights in a small room', level: 'Intermediate',
    takeaway: 'A cramped dining room can support distinct key, background, and hair-light roles. The background light is feathered, while a restrained snooted accent separates the hair.',
    exercise: 'Build the portrait with only the key, add the background light, then add the hair accent. Save a comparison after each addition with the camera and existing active lights unchanged.',
    lessonId: 'third-light', lessonIds: ['third-light', 'four-light-separation', 'first-observation'], fit: 'Adaptable',
    kitNote: 'Use either softbox as key; its shape differs from the source’s strip bank. Assign the accent to any flash with a confirmed trigger and suitable mount, choosing by placement and needed output. The snoot need not live permanently on the SB-5000.',
    format: 'Article with portraits and room pullback', verified: 'reviewed', checkedOn
  },
  {
    id: 'strobist-four-light-zones', title: 'Lighting 102: In the Zone',
    url: 'https://strobist.blogspot.com/2016/07/lighting-102-four-zones-four-names.html',
    provider: 'Strobist', author: 'David Hobby',
    topic: 'Reading shadows, transitions, and source reflections', level: 'Beginner',
    takeaway: 'Distinguish the shadow, the diffuse-lit surface, the transition between them, and the reflection of the source. This separates shadow softness from surface shine when evaluating a portrait.',
    exercise: 'With one softbox, identify these four regions on the face. Change source size and compare the shadow-edge width separately from the visible shine, then repeat with a real rounded object.',
    lessonId: 'first-observation', lessonIds: ['first-observation', 'relative-size', 'face-body-contours'], fit: 'Current kit',
    kitNote: 'One existing softbox is enough. The character’s skin and hair materials approximate appearance; inspect real skin or a rounded object to study surface reflection. Match diffuse face brightness when comparing highlight intensity.',
    format: 'Article with light-zone example', verified: 'reviewed', checkedOn
  },
  {
    id: 'tangents-flash-ambient-choice', title: 'Combining flash and ambient light',
    url: 'https://neilvn.com/tangents/combining-flash-and-ambient-light/',
    provider: 'Tangents', author: 'Neil van Niekerk',
    topic: 'Choosing the ambient baseline and flash contribution', level: 'Intermediate',
    takeaway: 'Begin with the available-light exposure, then decide how much of the subject’s illumination should come from flash. Several exposure combinations can support the same intention; copying numbers misses that decision.',
    exercise: 'Capture a window-only baseline, reduce the ambient contribution, then add one soft flash to restore the intended face brightness. Compare the background and shadow-side changes with the baseline.',
    lessonId: 'window-flash-balance', lessonIds: ['window-flash-balance', 'exposure-control', 'ambient-hss'], fit: 'Adaptable',
    kitNote: 'The source uses flagged TTL bounce flash; the exercise adapts its balancing principle to a manual softbox. The lab does not simulate TTL metering or calibrate real flash output. GPU room bounce is approximate; the CPU preview omits indirect bounce.',
    format: 'Article with exposure and portrait comparisons', verified: 'reviewed', checkedOn
  },
  {
    id: 'trotti-indoor-window-poses', title: 'Natural Light Indoor Portraits: Posing Ideas and Composition Tips',
    url: 'https://juliatrotti.com/blogs/photography/natural-light-indoor-portraits-posing-ideas',
    provider: 'Julia Trotti', author: 'Julia Trotti',
    topic: 'Window portraits, pose variation, and room composition', level: 'Beginner',
    takeaway: 'Pose and framing work together with the room’s lines and available light. A portrait series can alternate a clean background with more environmental context while retaining a coherent mood.',
    exercise: 'Keep one diffuse window fixed and compare seated, standing, and hand-near-face studies. Then change only the framing, checking whether background lines distract from the face.',
    lessonId: 'posing-and-light', lessonIds: ['posing-and-light', 'camera-perspective', 'window-flash-balance'], fit: 'Adaptable',
    kitNote: 'Use available study-character poses as adaptations, not exact replicas. Camera position determines perspective; focal length changes framing at a fixed position. Direct sunlight, flare, and all furniture-supported poses are not simulated. The written article was reviewed; its linked videos were not watched.',
    format: 'Illustrated article with linked videos', verified: 'reviewed', checkedOn
  },
  {
    id: 'nikon-sidibe-portrait-series', title: 'The Portrait as Assignment, Documentary and More',
    url: 'https://www.nikonusa.com/learn-and-explore/c/ideas-and-inspiration/the-portrait-as-assignment-documentary-and-more',
    provider: 'Nikon', author: 'Malike Sidibe / Nikon',
    topic: 'Collaborative posing, body contours, and a coherent series', level: 'Intermediate',
    takeaway: 'Plan variety within a coherent portrait assignment, communicate with the subject, and leave room for experimentation. Side light and colored accents can emphasize form and direct attention.',
    exercise: 'Keep one key fixed for frontal, three-quarter, and profile studies. Select three images with different intentions, then test one colored accent. With a real subject, invite their own variation on each suggested pose.',
    lessonId: 'posing-and-light', lessonIds: ['posing-and-light', 'face-body-contours', 'creative-capstone'], fit: 'Adaptable',
    kitNote: 'Your existing lights and one gel holder support a one-color adaptation. Several simultaneously colored sources need more gel mounts. The article’s hair-motion examples are inspiration for real practice; motion is not simulated by the static study characters.',
    format: 'Illustrated interview and portrait series', verified: 'reviewed', checkedOn
  },
  {
    id: 'nikon-three-point-roles', title: 'Introduction to Three-Point Lighting & Other Video Lighting Techniques',
    url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/introduction-to-three-point-lighting-other-video-lighting-techniques',
    provider: 'Nikon', author: 'Nikon education',
    topic: 'Key, fill, and hair-light roles', level: 'Beginner',
    takeaway: 'Give each source a purpose: the key establishes the portrait, fill adjusts the shadows, and an accent can separate hair or shoulders. These roles apply to still portraits as well as video.',
    exercise: 'Keep key and fill fixed. Toggle one rear accent and compare aims at the crown, hair edge, and shoulder; choose the lowest contribution that creates the intended separation.',
    lessonId: 'third-light', lessonIds: ['third-light', 'two-light-fill', 'four-light-separation'], fit: 'Current kit',
    kitNote: 'Any suitably mounted and triggered flash can take each role. The article’s half-power fill is an example, not a universal illumination ratio: distance and modifier loss also matter. Its written explanation was reviewed; the embedded video was not watched.',
    format: 'Short written explanation with video', verified: 'reviewed', checkedOn
  },
  {
    id: 'nikon-window-shadow-intent', title: 'Using Shadows and Light in Your Photographs',
    url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/using-shadows-and-light-in-your-photographs',
    provider: 'Nikon', author: 'Cliff Mautner / Nikon',
    topic: 'A deliberate window-only shadow baseline', level: 'Beginner',
    takeaway: 'Begin with window light alone and use the shadows intentionally before deciding whether the portrait needs additional illumination.',
    exercise: 'As an extension of the source tip, disable flashes and room fill and enable one side window. Observe the shadow pattern, then add a weak near-camera flash and describe the change.',
    lessonId: 'window-flash-balance', lessonIds: ['window-flash-balance', 'low-key', 'first-observation'], fit: 'Current kit',
    kitNote: 'This is a brief written tip, not a full tutorial. A real window and one existing flash support the comparison. Lab windows approximate diffuse daylight; direct sun and changing weather require real-world practice.',
    format: 'Short written tip', verified: 'reviewed', checkedOn
  }
];

export const portraitCoverage = {
  checkedOn,
  selected: portraitReadingList.length,
  providers: [...new Set(portraitReadingList.map(item => item.provider))],
  writtenPagesReviewed: portraitReadingList.filter(item => item.verified === 'reviewed').length,
  note: 'Eleven selected primary articles or written video companions fill portrait-reading, posing, feathering, small-room, and window-light gaps. This is a curated extension, not an exhaustive publisher archive. Linked videos were not watched; exercises are original adaptations.'
};
