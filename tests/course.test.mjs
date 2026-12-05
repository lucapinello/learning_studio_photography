import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lessons, presets, createReferenceScene } from '../dist/course.js';
import { equipment } from '../dist/equipment.js';
import { editStudioCamera, lightFloorDistanceLimit, resizeStudioRoom } from '../dist/studio-controls.js';
import { normalizeRoom } from '../dist/room.js';
import { getCameraPose, makeCameraRay } from '../dist/camera.js';
import { comparisonScene } from '../dist/study-state.js';
import { evToFactor, flashExposure } from '../dist/light-math.js';
import { allResources, filterResources } from '../dist/resources.js';

const knownUnits = new Set(equipment.map(unit => unit.id));
const presetById = new Map(presets.map(preset => [preset.id, preset]));
const isColored = light => light.gel && light.gel.toLowerCase() !== '#ffffff';

test('the posing lesson retains its chin and front/profile studies alongside two matched face-turn pairs', () => {
  const lesson = lessons.find(item => item.id === 'posing-and-light');
  assert.equal(lesson.comparison.images.length, 2);
  assert.ok(lesson.sections.some(section => section.illustration?.src.endsWith('chin-pitch-both-rigs.webp')));
  const gallery = lesson.sections.find(section => section.comparison?.id === 'fixed-shoulder-turn').comparison;
  assert.deepEqual(gallery.images.map(frame => frame.label), [
    'Female · Three-quarter turn', 'Female · Three-quarter, face turned back',
    'Male · Three-quarter turn', 'Male · Three-quarter, face turned back'
  ]);
  for (const frame of gallery.images) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the movement plan registers one stationary finish in the one-light upper-body reference', () => {
  const lesson = lessons.find(item => item.id === 'movement-endpoint');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  assert.deepEqual([lesson.labView, lesson.labPose, lesson.labFocus], ['body', 'neutral', 'A']);
  assert.deepEqual(scene.lights.filter(light => light.on).map(light => light.id), ['A']);
  const [key] = scene.lights;
  assert.deepEqual([key.x, key.y, key.z, key.size, key.target], [-.8, -.8, 1.65, .65, [0, 0, 1.25]]);

  const camera = getCameraPose({...scene, view: lesson.labView}, .8);
  assert.equal(camera.focalLength, 50);
  assert.deepEqual(camera.target, [0, 0, .89]);
  assert.ok(Math.abs(camera.position[1] + 25 / 12) < 1e-9);
  const frameWidth = camera.sensorWidth * -camera.position[1] / camera.focalLength;
  assert.ok(Math.abs(frameWidth - 1) < 1e-9);

  const diagram = lesson.sections.find(section => section.illustration).illustration;
  assert.deepEqual([diagram.src, diagram.width, diagram.height], ['./assets/lessons/movement-finish-plan.svg', 360, 336]);
  const reading = allResources.find(item => item.id.endsWith('hough-movement-zone'));
  assert.ok(reading.lessonIds.includes(lesson.id));
  assert.match(reading.exercise, /one held finish and three arrivals/i);
  assert.match(reading.exercise, /30 cm to camera right/);
});

test('the arm posing section keeps its own gallery and starts from the one-light upper-body reset', () => {
  const lesson = lessons.find(item => item.id === 'posing-and-light');
  const section = lesson.sections.find(item => item.heading === 'Give the arms a deliberate shape');
  assert.deepEqual([lesson.labForm, lesson.labPose, lesson.labView], ['feminine', 'neutral', 'body']);
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  const [key] = scene.lights.filter(light => light.on);
  assert.deepEqual([key.id, key.size, key.x, key.y, key.target], ['A', .65, -.8, -.8, [0, 0, 1.25]]);
  assert.deepEqual(section.comparison.images.map(i => i.label), ['Straight-on reference', 'Hand on hip']);
  for (const frame of section.comparison.images) {
    assert.equal(readFileSync(new URL('../dist/' + frame.src, import.meta.url)).toString('ascii', 8, 12), 'WEBP');
  }
});

test('the feathering reference opens on a fixed stand with its horizontal aim centred on the face', () => {
  const lesson = lessons.find(item => item.id === 'feathering');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  assert.deepEqual([lesson.labFocus, lesson.labShortcut, lesson.labForm, lesson.labPose, lesson.labView],
    ['A', 'aimX', 'feminine', 'neutral', 'portrait']);
  assert.deepEqual(scene.lights.filter(light => light.on).map(light => light.id), ['A']);
  const [key] = scene.lights;
  assert.deepEqual([key.modifier, key.grid, key.size, key.ev], ['softbox', false, 0.65, 0]);
  assert.deepEqual([key.x, key.y, key.z], [-0.8, -0.8, 1.65]);
  assert.deepEqual(key.target, [0, 0, 1.25]);
  assert.deepEqual(lesson.comparison.images.map(frame => frame.label.split(' · ')[0]),
    ['0.00 m', '+1.20 m', '−1.20 m']);
});

test('the aperture triplet starts with manual key alone and restores its level to within a thirtieth of a stop', () => {
  const lesson = lessons.find(item => item.id === 'exposure-control');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  const active = scene.lights.filter(light => light.on);
  assert.deepEqual(active.map(light => [light.id, light.ev, light.size]), [['A', 0, 0.65]]);
  assert.deepEqual(scene.camera, { iso: 100, shutter: 160, aperture: 5.6 });
  assert.equal(scene.ambient, 0);
  assert.equal(scene.windows?.length || 0, 0);
  assert.deepEqual([lesson.labFocus, lesson.labForm, lesson.labPose, lesson.labView], ['A', 'feminine', 'neutral', 'detail']);
  const stoppedDown = flashExposure({ ...scene.camera, aperture: 8 }) / flashExposure(scene.camera);
  assert.ok(Math.abs(Math.log2(stoppedDown) + 1) < 1 / 30);
  assert.ok(Math.abs(Math.log2(stoppedDown * evToFactor(1))) < 1 / 30);
  const frames = lesson.comparison.images;
  assert.deepEqual(frames.map(frame => frame.label), ['f/5.6 · A at 0 EV', 'f/8 · A at 0 EV', 'f/8 · A at +1 EV']);
  for (const frame of frames) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the feathering viewer presents direct aim before the positive and negative offsets', () => {
  const frames = lessons.find(lesson => lesson.id === 'feathering').comparison.images;
  assert.deepEqual(frames.map(frame => [frame.label.split(' · ')[0], frame.src.split('/').pop()]), [
    ['0.00 m', 'fill-off.webp'],
    ['+1.20 m', 'feather-aim-plus120.webp'],
    ['−1.20 m', 'feather-aim-minus120.webp']
  ]);
  for (const frame of frames) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the apparent-size diagrams use the same scale for diameter and distance as the single-light reference', () => {
  const lesson = lessons.find(item => item.id === 'relative-size');
  assert.equal(lesson.labShortcut, 'size');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  const [key] = scene.lights.filter(light => light.on);
  assert.deepEqual([key.id, key.modifier, key.size], ['A', 'softbox', 0.65]);
  const [x, y, z] = key.target;
  assert.ok(Math.abs(Math.hypot(key.x - x, key.y - y, key.z - z) - 1.20) < 1e-10);

  const distances = [[1.20, 1.20], [0.8125, 1.00]];
  const scales = [];
  assert.equal(lesson.comparison.images.length, distances.length);
  for (const [i, frame] of lesson.comparison.images.entries()) {
    const svg = readFileSync(new URL('../dist/' + frame.src, import.meta.url), 'utf8');
    const [, eyeX, eyeY] = svg.match(/<circle id="sitter" cx="([\d.]+)" cy="([\d.]+)"/);
    for (const [j, diameter] of [65, 80].entries()) {
      const line = svg.match(new RegExp('<line id="face-' + diameter + '"[^>]+>'))[0];
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(attr => Number(line.match(new RegExp(attr + '="([^"]+)"'))[1]));
      assert.equal(x1, x2);
      assert.equal((y1 + y2) / 2, Number(eyeY));
      scales.push((y2 - y1) / (diameter / 100), (x1 - Number(eyeX)) / distances[i][j]);
      const angle = (2 * Math.atan2(y2 - y1, 2 * (x1 - Number(eyeX))) * 180 / Math.PI).toFixed(1);
      assert.ok(svg.includes('>' + angle + '°</text>'));
    }
  }
  assert.ok(scales.every(scale => Math.abs(scale - scales[0]) < 1e-8));
});

test('the narrow-beam study opens with only the selected Nikon flash aimed at the wall', () => {
  const lesson = lessons.find(item => item.id === 'narrow-beams');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  const active = scene.lights.filter(light => light.on);
  assert.deepEqual(active.map(light => light.id), [lesson.labFocus]);
  const [light] = active;
  assert.deepEqual([light.id, light.unit, light.modifier, light.beam, light.size], ['C', 'nikon', 'grid', 40, 0.08]);
  assert.deepEqual(light.target, [0.8, 1.8, 1.25]);
  assert.equal(scene.camera.target[1], light.target[1]);
  assert.equal(lesson.comparison.images.length, 2);
  for (const image of lesson.comparison.images) {
    const file = readFileSync(new URL('../dist/' + image.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the classic pattern comparison opens at its illustrated loop angle with one gridded key', () => {
  const lesson = lessons.find(item => item.id === 'classic-shaping');
  const preset = presetById.get(lesson.presetId);
  const scene = createReferenceScene(preset, lesson);
  const [key] = scene.lights.filter(light => light.on);
  assert.deepEqual([key.id, key.modifier, key.size, key.grid, key.z], ['A', 'softbox', 0.65, true, 1.7]);
  assert.equal(scene.lights.filter(light => light.on).length, 1);
  assert.equal(Math.atan2(key.x, -key.y) * 180 / Math.PI, -45);
  assert.ok(Math.abs(Math.hypot(key.x, key.y) - Math.hypot(preset.lights[0].x, preset.lights[0].y)) < 1e-12);
  assert.deepEqual([lesson.labForm, lesson.labPose, lesson.labView], ['feminine', 'neutral', 'detail']);
  assert.equal(lesson.comparison.images.length, 2);
  for (const frame of lesson.comparison.images) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the low-key wall comparison keeps the gridded key and camera fixed at both wall distances', () => {
  const lesson = lessons.find(item => item.id === 'low-key');
  const reference = createReferenceScene(presetById.get(lesson.presetId), lesson);
  reference.view = lesson.labView;
  assert.deepEqual([lesson.labView, lesson.labForm, lesson.labPose], ['portrait', 'feminine', 'neutral']);
  const active = scene => scene.lights.filter(light => light.on);
  assert.deepEqual(active(reference).map(light => [light.id, light.size, light.grid]), [['A', 0.65, true]]);
  assert.equal(normalizeRoom(reference.room).backdropY, 1.8);
  const near = resizeStudioRoom(reference, { backdropY: 0.7 }).scene;
  assert.equal(near.room.backdropY, 0.7);
  assert.deepEqual(active(near), active(reference));
  assert.deepEqual(getCameraPose(near), getCameraPose(reference));
  assert.deepEqual(near.camera, reference.camera);
  assert.equal(near.background, reference.background);
  assert.equal(lesson.comparison.images.length, 4);
  assert.match(lesson.comparison.images[3].label, /1\.49 m/);
  for (const frame of lesson.comparison.images) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the high-key wall comparison adds the second background light without moving the first', () => {
  const lesson = lessons.find(item => item.id === 'high-key');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  assert.deepEqual([lesson.labFocus, lesson.labView,lesson.labShortcut], ['C', 'portrait','on']);
  assert.deepEqual(scene.lights.filter(l=>l.on).map(l=>l.id),['A','B']);
  assert.equal(lesson.comparison.images.length,3);
  assert.ok(presetById.get(lesson.presetId).lights.every(l=>l.on),'Free preset keeps both wall lights');
  scene.lights.find(l=>l.id==='C').on=true;
  const firstFrame=structuredClone(scene);
  scene.lights.find(l=>l.id==='D').on=true;
  assert.deepEqual(comparisonScene(scene,'without','D').lights,firstFrame.lights);
  assert.deepEqual(firstFrame.lights.filter(light => light.on).map(light => light.id), ['A', 'B', 'C']);
  const wallLights = scene.lights.filter(light => light.id === 'C' || light.id === 'D');
  assert.ok(wallLights.every(light => light.on && light.modifier === 'bare' && light.target[1] === 1.8));
  assert.ok(wallLights.every(light => light.x * light.target[0] < 0), 'Both background flashes cross-aim toward the opposite side');
  assert.deepEqual(firstFrame.lights.slice(0, 3), scene.lights.slice(0, 3));
  for (const frame of lesson.comparison.images) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the gel lesson isolates the gridded background flash from all three neutral lights', () => {
  const lesson = lessons.find(item => item.id === 'color-spill');
  const reference = createReferenceScene(presetById.get(lesson.presetId), lesson);
  assert.deepEqual([lesson.labFocus,lesson.labShortcut],['B','without']);
  const [gel] = reference.lights.filter(isColored);
  assert.deepEqual([gel.id, gel.unit, gel.modifier, gel.target], ['B', 'v100', 'grid', [0, 1.8, 1.25]]);
  const active = mode => comparisonScene(reference, mode, 'B').lights.filter(light => light.on).map(light => light.id);
  assert.deepEqual(active('without'), ['A', 'C', 'D']);
  assert.deepEqual(active('solo'), ['B']);
  assert.deepEqual(active(''), ['A', 'B', 'C', 'D']);
  assert.equal(lesson.comparison.images.length, 3);
  for (const frame of lesson.comparison.images) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the fill-direction reference adjusts B independently of the underlying two-light preset', () => {
  const lesson = lessons.find(item => item.id === 'fill-shadow-direction');
  const preset = presetById.get(lesson.presetId);
  const original = structuredClone(preset);
  const reference = createReferenceScene(preset, lesson);
  const fill = reference.lights.find(light => light.id === 'B');
  assert.equal(lesson.labFocus, 'B');
  assert.deepEqual(reference.lights.filter(light => light.on).map(light => light.id), ['A', 'B']);
  assert.deepEqual(reference.lights.filter(light => light.id !== 'B'), original.lights.filter(light => light.id !== 'B'));
  assert.equal(Math.round(Math.atan2(fill.x, -fill.y) * 180 / Math.PI), 65);
  assert.equal(Math.hypot(fill.x, fill.y).toFixed(2), '1.26');
  assert.deepEqual([fill.z, fill.ev, fill.modifier, fill.size], [1.65, 0, 'bare', 0.08]);
  fill.ev = -4;
  assert.equal(createReferenceScene(preset, lesson).lights.find(light => light.id === 'B').ev, 0);
  assert.deepEqual(createReferenceScene(preset), original);
  assert.deepEqual(preset, original);
});

test('every lesson opens an existing study with a valid quiz', () => {
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length, 'Lesson IDs must be unique');
  for (const lesson of lessons) {
    assert.ok(presetById.has(lesson.presetId), `${lesson.id}: missing lab study`);
    assert.ok(lesson.sections?.length && lesson.exercise?.steps?.length, `${lesson.id}: incomplete lesson`);
    assert.ok(Number.isInteger(lesson.quiz.answer), `${lesson.id}: answer must be an index`);
    assert.ok(lesson.quiz.answer >= 0 && lesson.quiz.answer < lesson.quiz.options.length, `${lesson.id}: answer outside options`);
    assert.equal(new Set(lesson.quiz.options).size, lesson.quiz.options.length, `${lesson.id}: duplicate answer options`);
    assert.ok(lesson.quiz.explanation, `${lesson.id}: missing answer explanation`);
    for (const field of ['lookFor', 'change', 'keepFixed']) {
      assert.ok(typeof lesson.studyBrief?.[field] === 'string' && lesson.studyBrief[field].trim(), `${lesson.id}: missing ${field} study brief`);
    }
    if (lesson.labFocus) {
      const opening = createReferenceScene(presetById.get(lesson.presetId), lesson);
      const focusedLight = opening.lights.find(light => light.id === lesson.labFocus);
      // These exercises select the flash the learner will switch on for the second frame.
      const addingFocusedFlash = lesson.id === 'window-flash-balance' || lesson.id === 'clamshell-beauty' || lesson.id === 'high-key';
      assert.equal(focusedLight?.on, !addingFocusedFlash, `${lesson.id}: wrong initial state for the selected flash`);
    }
  }
});

test('lesson light counts include flashes introduced after the opening comparison', () => {
  const laterFlashes = {
    'window-flash-balance': ['A'], 'clamshell-beauty': ['B'],
    'narrow-beams': ['A'], 'low-key': ['D'], 'high-key': ['C','D']
  };
  for (const lesson of lessons) {
    const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
    const opening = scene.lights.filter(light => light.on).map(light => light.id);
    const used = new Set([...opening, ...(laterFlashes[lesson.id] || [])]);
    assert.equal(lesson.lightCount, used.size, `${lesson.id}: light-count label disagrees with the exercise`);
  }
});

test('the contour study opens on the frontal shirt crop without changing the shared key', () => {
  const position = lessons.findIndex(lesson => lesson.id === 'face-body-contours');
  const lesson = lessons[position];
  const preset = presetById.get(lesson.presetId);
  assert.ok(position > lessons.findIndex(item => item.id === 'shadow-direction'));
  assert.ok(position > lessons.findIndex(item => item.id === 'relative-size'));
  assert.ok(position < lessons.findIndex(item => item.lightCount === 2));
  assert.deepEqual([lesson.labFocus, lesson.labShortcut, lesson.labForm, lesson.labPose, lesson.labView],
    ['A', 'azimuth', 'feminine', 'neutral', 'body']);
  const scene = createReferenceScene(preset, lesson);
  assert.deepEqual(scene.lights.filter(light => light.on).map(light => light.id), ['A']);
  const key = scene.lights.find(light => light.id === 'A');
  const sharedKey = preset.lights.find(light => light.id === 'A');
  assert.deepEqual([sharedKey.x, sharedKey.y, sharedKey.target], [-0.8, -0.8, [0, 0, 1.25]]);
  assert.deepEqual([key.x, key.y, key.z, key.target], [0, -Math.hypot(sharedKey.x, sharedKey.y), 1.65, [0, 0, 0.8]]);
  assert.deepEqual([key.modifier, key.size, key.grid, key.ev], ['softbox', 0.65, false, 0]);
  const frames = lesson.comparison.images;
  assert.deepEqual(frames.map(frame => frame.label.split(' · ')[0]), ['0°', '−75°']);
  for (const frame of frames) {
    assert.deepEqual([frame.width, frame.height], [400, 500]);
    assert.equal(readFileSync(new URL('../dist/' + frame.src, import.meta.url)).toString('ascii', 8, 12), 'WEBP');
  }
});

test('the first lesson illustrates its direction change with the same reference frame as the height study', () => {
  const lesson = lessons.find(item => item.id === 'first-observation');
  for (const item of [lesson, lessons.find(entry => entry.id === 'shadow-direction')]) {
    assert.deepEqual([item.labForm, item.labPose, item.labView, item.labFocus], ['feminine', 'neutral', 'detail', 'A']);
  }
  const heightStudy = lessons.find(item => item.id === 'key-height-study');
  const [key] = presetById.get(lesson.presetId).lights.filter(light => light.on);
  assert.equal(Math.round(Math.atan2(key.x, -key.y) * 180 / Math.PI), -45);
  assert.equal(lesson.presetId, heightStudy.presetId);
  assert.deepEqual([lesson.labFocus, lesson.labView, lesson.labPose], ['A', 'detail', 'neutral']);
  const [reference, side] = lesson.comparison.images;
  assert.equal(reference.src, heightStudy.comparison.images[0].src);
  assert.match(side.label, /−75°/);
  assert.equal(readFileSync(new URL('../dist/' + side.src, import.meta.url)).toString('ascii', 8, 12), 'WEBP');
  assert.match(lesson.studyBrief.change, /Direction around subject.*−45°.*−75°/);
});

test('the illustrated distance exercise opens at the near frame and includes its reference images and readings', () => {
  const lesson = lessons.find(item => item.id === 'softbox-distance-study');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  const active = scene.lights.filter(light => light.on);
  assert.deepEqual(active.map(light => light.id), ['A']);
  const [key] = active;
  assert.equal(key.modifier, 'softbox');
  assert.equal(key.size, 0.65);
  assert.equal(Math.hypot(key.x, key.y).toFixed(2), '1.13');
  assert.equal(Math.round(Math.atan2(key.x, -key.y) * 180 / Math.PI), -45);
  assert.deepEqual([key.z, key.ev, key.target], [1.65, 0, [0, 0, 1.25]]);
  assert.deepEqual([lesson.labView, lesson.labPose, lesson.labForm], ['detail', 'head-tilt', 'feminine']);
  const files = lesson.comparison.images.map(item => readFileSync(new URL('../dist/' + item.src, import.meta.url)));
  assert.equal(files.length, 2);
  for (const file of files) assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  assert.ok(!files[0].equals(files[1]), 'The distance comparison needs two distinct renders');
  const readings = filterResources(allResources, { lessonId: lesson.id });
  assert.deepEqual(new Set(readings.map(item => item.status)), new Set(['book', 'reviewed']));
});

test('the falloff reference starts at the near cheek and wall exposure and can reach the far stand mark', () => {
  const lesson = lessons.find(item => item.id === 'distance-falloff');
  assert.equal(lesson.labShortcut, 'distance');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  assert.deepEqual([lesson.labFocus, lesson.labForm, lesson.labPose, lesson.labView], ['A', 'feminine', 'head-tilt', 'detail']);
  const active = scene.lights.filter(light => light.on);
  assert.deepEqual(active.map(light => light.id), ['A']);
  const [key] = active;
  const nearFloor = Math.hypot(key.x, key.y), direction = Math.atan2(key.x, -key.y) * 180 / Math.PI;
  assert.deepEqual([key.modifier, key.grid, key.size, key.target], ['softbox', false, .65, [0, 0, 1.25]]);
  assert.deepEqual([nearFloor.toFixed(2), direction, key.z, key.ev], ['1.13', -45, 1.65, 0]);
  assert.deepEqual([scene.camera.iso, scene.camera.aperture, scene.camera.shutter], [100, 5.6, 160]);
  assert.equal(scene.ambient, 0);
  const room = normalizeRoom(scene.room);
  assert.equal(room.backdropY, 1.80);
  assert.ok(lightFloorDistanceLimit(room, direction) >= 2.25 && room.height - .1 >= 2.05);
  const elevation = (distance, height) => Math.atan2(height - key.target[2], distance) * 180 / Math.PI;
  assert.ok(Math.abs(elevation(nearFloor, key.z) - elevation(2.25, 2.05)) < .15);
  assert.ok(lesson.relatedLessonIds.includes('softbox-distance-study'));
});

test('the hand-shadow comparison opens at its hand-down reference',()=>{
  const lesson=lessons.find(item=>item.id==='hand-shadow-study');
  assert.deepEqual([lesson.presetId,lesson.labForm,lesson.labPose,lesson.labView],['single-light','feminine','neutral','detail']);
  assert.equal(lesson.labShortcut, 'pose');
  assert.deepEqual(lesson.comparison.images.map(item=>item.src.split('?')[0]),['./assets/lessons/hand-down.webp','./assets/lessons/hand-temple.webp']);
  assert.ok(filterResources(allResources,{lessonId:lesson.id}).length);
});
test('the posing study follows contours with the same one-light reference', () => {
  const contourPosition = lessons.findIndex(lesson => lesson.id === 'face-body-contours');
  const lesson = lessons[contourPosition + 1];
  assert.equal(lesson.id, 'posing-and-light');
  assert.equal(lesson.presetId, lessons[contourPosition].presetId);
  assert.equal(lesson.labPose, 'neutral');
  assert.equal(lesson.labView, 'body');
  const active = presetById.get(lesson.presetId).lights.filter(light => light.on);
  assert.deepEqual(active.map(light => light.id), [lesson.labFocus]);
});

test('camera study starts at its near 85 mm frame and its far 170 mm view matches the far central crop', () => {
  const lesson = lessons.find(item => item.id === 'camera-perspective');
  const preset = presetById.get(lesson.presetId);
  const near = createReferenceScene(preset, lesson);
  assert.deepEqual([lesson.labForm, lesson.labPose], ['feminine', 'three-quarter']);
  assert.deepEqual(near.camera.position, [0, -1.05, 1.20]);
  assert.deepEqual(near.camera.target, [0, 0, 1.20]);
  assert.equal(near.camera.focalLength, 85);
  const far = editStudioCamera(near, 'distance', 2.10);
  const long = editStudioCamera(far, 'focalLength', 170);
  assert.deepEqual(far.camera.position, [0, -2.10, 1.20]);
  assert.deepEqual(long.camera.position, far.camera.position);
  assert.deepEqual(long.camera.target, near.camera.target);
  assert.deepEqual(long.lights, near.lights);
  assert.equal(preset.camera.position, undefined);
  for (const [u, v] of [[0, 0], [0.5, 0.5], [0.8, 0.3], [1, 1]]) {
    const cropRay = makeCameraRay(getCameraPose(far), 0.25 + u / 2, 0.25 + v / 2);
    const longRay = makeCameraRay(getCameraPose(long), u, v);
    cropRay.direction.forEach((value, i) => assert.ok(Math.abs(value - longRay.direction[i]) < 1e-12));
  }
  assert.equal(lesson.comparison.images.length, 3);
});

test('the cheek-balance assignment follows fill direction and keeps its shared preset reusable', () => {
  const index = lessons.findIndex(lesson => lesson.id === 'balance-both-cheeks');
  const fillIndex = lessons.findIndex(lesson => lesson.id === 'fill-shadow-direction');
  const clamshellIndex = lessons.findIndex(lesson => lesson.id === 'clamshell-beauty');
  assert.ok(fillIndex >= 0 && fillIndex < index && index < clamshellIndex);
  const lesson = lessons[index];
  const preset = presetById.get(lesson.presetId);
  const baseline = structuredClone(preset);
  const opening = createReferenceScene(preset, lesson);
  const original = structuredClone(opening);
  const fill = opening.lights.find(light => light.id === 'B');
  fill.ev = .1;
  fill.target[0] = .5;
  assert.deepEqual(createReferenceScene(preset, lesson), original);
  assert.deepEqual(preset, baseline);
});

test('the Hough wall-edge rehearsal isolates a wall flash without changing the fixed face key', () => {
  const lesson = lessons.find(item => item.id === 'background-shadow-edge');
  assert.deepEqual([lesson.labFocus, lesson.labShortcut, lesson.lightCount], ['B', 'without', 2]);
  const preset = presetById.get(lesson.presetId);
  const before = structuredClone(preset);
  const scene = createReferenceScene(preset, lesson);
  const [key, background] = scene.lights;
  assert.deepEqual(key, preset.lights[0]);
  assert.deepEqual([background.id, background.unit, background.modifier, background.size, background.beam, background.ev],
    ['B', 'v100', 'bare', .08, 60, .8]);
  assert.deepEqual([background.z, background.target, scene.room.backdropY], [1.25, [-.7, 1.8, 1.12], 1.8]);
  assert.ok(Math.abs(Math.hypot(background.x, background.y) - 1.41) < 1e-10);
  assert.ok(Math.abs(Math.atan2(background.x, -background.y) * 180 / Math.PI + 115) < 1e-10);
  for (const [mode, ids] of [['without', ['A']], ['solo', ['B']], ['', ['A', 'B']]]) {
    const shown = comparisonScene(scene, mode, 'B');
    assert.deepEqual(shown.lights.filter(light => light.on).map(light => light.id), ids);
  }
  assert.deepEqual(preset, before);
  const [assignment] = filterResources(allResources, {lessonId: lesson.id, status: 'book', query: 'Hough'});
  assert.equal(assignment.id, 'book-hough-studio-art-hough-shadow-edge-distance');
  assert.match(assignment.pageLocator, /189–192.*4\.2.*190.*191/);
  assert.ok(lesson.references.some(source => source.url === 'https://spark.iop.org/shadows-and-rays-screen'));
});

test('the folded-arm comparison keeps the key, pose and lens fixed as the camera crosses the sitter', () => {
  const posing = lessons.find(lesson => lesson.id === 'posing-and-light');
  const folded = lessons[lessons.indexOf(posing) + 1];
  assert.equal(folded.id, 'crossed-arm-view');
  assert.ok(posing.relatedLessonIds.includes(folded.id));
  assert.ok(folded.relatedLessonIds.includes(posing.id));
  assert.deepEqual(folded.references, [posing.references.find(source => source.url.includes('canon.com'))]);
  assert.deepEqual([folded.labPose, folded.labForm, folded.labView, folded.labFocus, folded.labShortcut],
    ['arms-crossed', 'feminine', 'body', 'A', 'cameraDirection']);
  assert.deepEqual(folded.comparison.images.map(({src}) => src),
    ['./assets/lessons/crossed-arm-left.webp?v=0.8.3', './assets/lessons/crossed-arm-centre.webp', './assets/lessons/crossed-arm-right.webp?v=0.8.3']);
  const preset = presetById.get(folded.presetId);
  const before = structuredClone(preset);
  const start = createReferenceScene(preset, folded);
  const finish = editStudioCamera(start, 'azimuth', 32);
  for (const [scene, direction] of [[start, -32], [editStudioCamera(start, 'azimuth', 0), 0], [finish, 32]]) {
    const {position: [x, y, height], target, focalLength} = getCameraPose(scene);
    assert.ok(Math.abs(Math.atan2(x, -y) * 180 / Math.PI - direction) < 1e-8);
    assert.ok(Math.abs(Math.hypot(x, y) - 25 / 12) < 1e-8);
    assert.deepEqual([height, target, focalLength], [.89, [0, 0, .89], 50]);
  }
  const [key] = start.lights;
  assert.deepEqual(start.lights.filter(light => light.on).map(light => light.id), ['A']);
  assert.deepEqual([key.x, key.y, key.z, key.modifier, key.size, key.grid, key.ev, key.target],
    [0, -1.13, 1.06, 'softbox', .8, false, -.2, [0, 0, 1.05]]);
  assert.deepEqual({...finish, camera:{...finish.camera, position:start.camera.position}}, start);
  assert.deepEqual(preset, before);
});

test('the shoulder-release gallery starts raised at an oblique portrait camera with the stock one-light rig', () => {
  const study = lessons.find(lesson => lesson.id === 'release-near-shoulder');
  const posing = lessons.find(lesson => lesson.id === 'posing-and-light');
  assert.ok(posing.relatedLessonIds.includes(study.id));
  assert.ok(study.relatedLessonIds.includes(posing.id));
  assert.deepEqual([study.labShortcut, study.labPose, study.labForm, study.labView],
    ['pose', 'shoulder-lift', 'masculine', 'portrait']);
  const preset = presetById.get(study.presetId);
  const startingScene = createReferenceScene(preset, study);
  assert.deepEqual(startingScene.lights, preset.lights);
  assert.deepEqual(startingScene.lights.filter(light => light.on).map(light => [light.id, light.size, light.x, light.y, light.target]),
    [['A', .65, -.8, -.8, [0, 0, 1.25]]]);
  const {position: [x, y, height], target, focalLength} = getCameraPose(startingScene);
  assert.ok(Math.abs(Math.atan2(x, -y) * 180 / Math.PI + 35) < 1e-8);
  assert.ok(Math.abs(Math.hypot(x, y) - 1.70) < 1e-8);
  assert.deepEqual([height, target, focalLength], [1.12, [0, 0, 1.12], 85]);
  assert.deepEqual(study.comparison.images.map(image => image.src),
    ['./assets/lessons/near-shoulder-lifted.webp', './assets/lessons/near-shoulder-relaxed.webp']);
});

test('the hip-lean gallery opens with the upright subject at its oblique camera and front softbox', () => {
  const lesson = lessons.find(item => item.id === 'lean-from-hips');
  const scene = createReferenceScene(presetById.get(lesson.presetId), lesson);
  assert.deepEqual([lesson.labView, lesson.labForm, lesson.labPose, lesson.labShortcut], ['body', 'feminine', 'neutral', 'pose']);
  assert.deepEqual(lesson.comparison.images.map(image => image.label),
    ['Straight-on reference', 'Lean slightly forward', 'Chin forward and down']);
  const { position: [x, y, height], target, focalLength } = getCameraPose(scene);
  assert.ok(Math.abs(Math.atan2(x, -y) - Math.PI / 4) < 1e-10);
  assert.ok(Math.abs(Math.hypot(x, y) - 25 / 12) < 1e-10);
  assert.equal(focalLength, 50);
  assert.equal(height, .89);
  assert.deepEqual(target, [0, 0, .89]);
  const active = scene.lights.filter(light => light.on);
  assert.deepEqual(active.map(light => [light.id, light.modifier, light.x]), [['A', 'softbox', 0]]);
  assert.ok(active[0].y < 0);
});

test('cast-shadow study changes only camera direction between its two viewpoints', () => {
  const lesson = lessons.find(item => item.id === 'place-cast-shadow');
  const preset = presetById.get(lesson.presetId);
  const originalPreset = structuredClone(preset);
  const originalLesson = structuredClone(lesson);
  const start = createReferenceScene(preset, lesson);
  const finish = editStudioCamera(start, 'azimuth', 10);
  const startingPose = getCameraPose(start);
  const endingPose = getCameraPose(finish);
  for (const [pose, angle] of [[startingPose, -15], [endingPose, 10]]) {
    const [x, y, z] = pose.position;
    assert.deepEqual(pose.target, [0, 0, .89]);
    assert.ok(Math.abs(Math.atan2(x, -y) * 180 / Math.PI - angle) < 1e-8);
    assert.ok(Math.abs(Math.hypot(x, y) - 25 / 12) < 1e-8);
    assert.equal(z, .89);
    assert.equal(pose.focalLength, 50);
  }
  const active = start.lights.filter(light => light.on);
  assert.deepEqual(active.map(light => light.id), ['A']);
  const [key] = active;
  assert.deepEqual([key.modifier, key.x, key.y, key.z, key.size, key.ev, key.beam], ['bare', -.22, -1.4, 1.45, .07, .2, 95]);
  assert.deepEqual(key.target, [0, 0, 1.25]);
  assert.equal(start.room.backdropY, .7);
  assert.equal(start.background, .55);
  assert.equal(start.ambient, 0);
  assert.equal(start.windows?.length || 0, 0);
  assert.equal(lesson.labShortcut, 'cameraDirection');
  assert.deepEqual({...finish, camera:start.camera}, start);
  assert.deepEqual({...finish.camera, position:start.camera.position}, start.camera);
  assert.deepEqual(createReferenceScene(preset, lesson), start);
  assert.deepEqual(preset, originalPreset);
  assert.deepEqual(lesson, originalLesson);
});

test('camera and window foundations keep one flash before the second-flash stage', () => {
  const twoLightPosition = lessons.findIndex(lesson => lesson.lightCount === 2);
  for (const id of ['camera-perspective', 'window-flash-balance']) {
    const position = lessons.findIndex(lesson => lesson.id === id);
    assert.ok(position >= 0 && position < twoLightPosition, `${id}: must precede the second-flash study`);
    const lesson = lessons[position];
    const active = presetById.get(lesson.presetId).lights.filter(light => light.on);
    assert.deepEqual(active.map(light => light.id), [lesson.labFocus]);
    assert.equal(lesson.lightCount, 1, `${id}: the lesson count describes flashes`);
  }
  assert.equal(lessons.find(lesson => lesson.id === 'camera-perspective').labView, 'detail');
  const windowLesson = lessons.find(lesson => lesson.id === 'window-flash-balance');
  assert.equal(windowLesson.labView, 'portrait');
  assert.equal(windowLesson.labWindows, true, 'The window exercise needs its diffuse daylight source on entry');
});

test('daylight and clamshell lessons open with window alone or upper key alone', () => {
  for (const [lessonId, active, focus] of [
    ['window-flash-balance', [], 'A'],
    ['clamshell-beauty', ['A'], 'B'],
  ]) {
    const lesson = lessons.find(item => item.id === lessonId);
    const preset = presetById.get(lesson.presetId);
    const scene = createReferenceScene(preset, lesson);
    assert.deepEqual(scene.lights.filter(light => light.on).map(light => light.id), active);
    assert.equal(lesson.labFocus, focus);
    assert.equal(scene.lights.find(light => light.id === focus).on, false);
    assert.equal(preset.lights.find(light => light.id === focus).on, true);
  }
});

test('the window shutter sequence reproduces its second frame on launch', () => {
  const lesson = lessons.find(item => item.id === 'window-flash-balance');
  const opening = createReferenceScene(presetById.get(lesson.presetId), lesson);
  assert.deepEqual(opening.camera, { iso: 100, aperture: 5.6, shutter: 160 });
  assert.deepEqual(opening.windows.map(w => [w.wall, w.enabled, w.ev, w.width, w.windowHeight]), [
    ['left', true, 0, 1.2, 1.4]
  ]);
  assert.equal(opening.lights[0].ev, 0);
  assert.match(lesson.comparison.images[1].label, /Window only.*1\/160/);
  assert.equal(lesson.comparison.images.length, 4);
  assert.match(lesson.comparison.images[3].label, /Window \+ A.*1\/80/);
  for (const image of lesson.comparison.images) {
    const file = readFileSync(new URL('../dist/' + image.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('presets use four distinct known flashes and finite geometry', () => {
  assert.equal(presetById.size, presets.length, 'Preset IDs must be unique');
  for (const preset of presets) {
    assert.equal(preset.lights.length, 4, `${preset.id}: four selectable sources are required`);
    assert.equal(new Set(preset.lights.map(light => light.id)).size, 4, `${preset.id}: duplicate source label`);
    assert.equal(new Set(preset.lights.map(light => light.unit)).size, 4, `${preset.id}: one physical flash used twice`);
    for (const light of preset.lights) {
      assert.ok(knownUnits.has(light.unit), `${preset.id}: unknown unit ${light.unit}`);
      assert.ok([light.x, light.y, light.z, light.ev, light.beam, light.size, ...light.target].every(Number.isFinite), `${preset.id}/${light.id}: non-finite geometry`);
      assert.equal(light.target.length, 3, `${preset.id}/${light.id}: invalid target`);
      assert.ok(light.z > 0 && light.size > 0 && light.beam > 0 && light.beam <= 180, `${preset.id}/${light.id}: invalid dimensions`);
      assert.ok(Math.hypot(light.target[0] - light.x, light.target[1] - light.y, light.target[2] - light.z) > 0.05, `${preset.id}/${light.id}: light coincides with its target`);
      assert.match(light.gel, /^#[0-9a-f]{6}$/i, `${preset.id}/${light.id}: invalid color`);
    }
    assert.equal(preset.lightCount, preset.lights.filter(light => light.on).length, `${preset.id}: stale active count`);
  }
});

test('starting recipes fit the two softboxes, one SR adapter and one AK-R1 kit', () => {
  for (const preset of presets) {
    const active = preset.lights.filter(light => light.on);
    const boxes = active.filter(light => light.modifier === 'softbox');
    assert.ok(boxes.length <= 2, `${preset.id}: more than two softboxes`);
    assert.equal(new Set(boxes.map(light => light.size)).size, boxes.length, `${preset.id}: repeats a physical softbox`);
    for (const box of boxes) assert.ok([0.65, 0.8].includes(box.size), `${preset.id}: unavailable softbox size`);

    // Fabric grids stay with their softbox and do not consume the small AK-R1 grid.
    const adapted = active.filter(light => ['nikon', 'sigma'].includes(light.unit)
      && (['snoot', 'grid'].includes(light.modifier) || isColored(light)));
    assert.ok(adapted.length <= 1, `${preset.id}: requires a second SR adapter`);
    assert.ok(active.filter(light => light.modifier === 'snoot').length <= 1, `${preset.id}: requires a second snoot`);
    assert.ok(active.filter(light => light.modifier === 'grid').length <= 1, `${preset.id}: requires a second AK-R1 grid`);
    assert.ok(active.filter(isColored).length <= 1, `${preset.id}: requires another gel holder`);
  }
});

test('all preset exposures stay within the lab normal-sync model', () => {
  for (const preset of presets) {
    assert.ok(preset.camera.shutter > 0 && preset.camera.shutter <= 200, `${preset.id}: HSS is outside this model`);
    assert.ok(preset.camera.iso > 0 && preset.camera.aperture > 0, `${preset.id}: invalid camera exposure`);
    assert.ok(preset.ambient >= 0 && preset.background >= 0 && preset.background <= 1, `${preset.id}: invalid scene illumination`);
  }
});

test('the hair lesson focuses on the newly added source without changing its reference lights', () => {
  const lesson = lessons.find(item => item.id === 'third-light');
  const reference = presetById.get('soft-loop');
  const study = presetById.get(lesson.presetId);
  const additions = study.lights.filter(light => light.on && !reference.lights.find(old => old.id === light.id).on);
  assert.deepEqual(additions.map(light => light.id), [lesson.labFocus]);
  assert.equal(additions[0].modifier, 'snoot');
  assert.ok(additions[0].target[2] > 1.35, 'The opening accent should aim at upper hair rather than the face');
});

test('successive fill, accent and backdrop illustrations share the preceding full setup', () => {
  const sequence = ['two-light-fill', 'third-light', 'four-light-separation'].map(id => lessons.find(lesson => lesson.id === id));
  for (const [index, addedSlot] of ['D', 'C'].entries()) {
    const previous = sequence[index], next = sequence[index + 1];
    assert.equal(next.comparison.images[0].src, previous.comparison.images[1].src);
    assert.equal(next.labFocus, addedSlot);
    const before = presetById.get(previous.presetId), after = presetById.get(next.presetId);
    assert.deepEqual(before.camera, after.camera);
    const activeWithout = (preset, slot) => preset.lights.filter(light => light.on && light.id !== slot);
    assert.deepEqual(activeWithout(after, addedSlot), activeWithout(before, addedSlot));
    const file = readFileSync(new URL('../dist/' + next.comparison.images[1].src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the bounce field study opens with a direct frontal stand light for the direction rehearsal', () => {
  const lesson = lessons.find(item => item.id === 'bounce-surface');
  const preset = presetById.get(lesson.presetId);
  const original = structuredClone(preset);
  const scene = createReferenceScene(preset, lesson);
  assert.deepEqual(scene.lights.filter(light => light.on).map(light => light.id), ['A']);
  const key = scene.lights.find(light => light.id === 'A');
  assert.equal(key.modifier, 'bare');
  assert.equal(Math.atan2(key.x, -key.y), 0);
  assert.equal(Math.hypot(key.x, key.y), 1.4);
  assert.equal(lesson.labShortcut, 'azimuth');
  assert.deepEqual(preset, original);
  const diagram = lesson.sections.find(section => section.illustration)?.illustration;
  assert.ok(diagram);
  const svg = readFileSync(new URL('../dist/' + diagram.src, import.meta.url), 'utf8');
  assert.ok(svg.includes(`viewBox="0 0 ${diagram.width} ${diagram.height}"`));
});

test('each lesson opens with its own short explanation, separate from the catalogue summary', async () => {
  const { introductions } = await import('../dist/lesson-introductions.js');
  assert.deepEqual(Object.keys(introductions).sort(), lessons.map(l => l.id).sort());
  assert.equal(new Set(lessons.map(l => l.introduction)).size, lessons.length);
  for (const {id, introduction, summary} of lessons) {
    assert.equal(introduction, introductions[id]);
    assert.ok(introduction.trim() && introduction.trim() !== summary.trim(), id);
    assert.doesNotMatch(introduction, /[\r\n]/, id);
    assert.ok(introduction.split(/\s+/).length <= 60, id);
  }
  const opening = introductions['classic-shaping'];
  assert.match(opening, /Rembrandt.*nose and cheek shadows meet.*triangle of light/i);
  assert.match(opening, /loop lighting.*gap/i);
});

test('the shared crown accent stays distinct from the shoulder rim and deliberate spill comparison',()=>{
  const study=id=>{
    const lesson=lessons.find(l=>l.id===id);
    return createReferenceScene(presetById.get(lesson.presetId),lesson).lights.find(l=>l.id==='D');
  };
  const accent=study('third-light');
  assert.deepEqual(accent,study('four-light-separation'));
  assert.deepEqual([accent.x,accent.y,accent.z,accent.ev,accent.beam],[.35,.58,1.82,.5,24]);
  assert.deepEqual(accent.target,[.04,0,1.43]);
  assert.equal(Math.round(Math.atan2(accent.x,-accent.y)*180/Math.PI),149);
  const spill=study('read-both-sides-of-an-edge');
  const rim=study('rim-flare-test');
  assert.deepEqual([spill.x,spill.y,spill.z],[.6,.3,1.55]);
  assert.deepEqual([rim.x,rim.y,rim.z],[.6,.52,1.55]);
  assert.deepEqual([spill.ev,spill.beam,rim.ev,rim.beam],[.5,32,0,24]);
  const frames=lessons.find(l=>l.id==='third-light').sections.find(s=>s.comparison?.id==='crown-coverage').comparison.images;
  assert.equal(frames.length,3);
  for(const frame of frames){
    assert.equal(readFileSync(new URL('../dist/'+frame.src,import.meta.url)).toString('ascii',8,12),'WEBP');
  }
});

test('the first exercise shortcut selects the control used by the learner',()=>{
  for(const [id,key] of Object.entries({'window-flash-balance':'shutter','exposure-control':'aperture',
      'softbox-distance-study':'distance','posing-and-light':'pose','broad-short-study':'azimuth'})){
    const lesson=lessons.find(item=>item.id===id);
    assert.equal(lesson.labShortcut,key);assert.equal(lesson.labForm,'feminine');
  }
});

test('the seated study pairs both rigs under the same realigned face key',()=>{
  const lesson=lessons.find(item=>item.id==='posing-and-light');
  const comparison=lesson.sections.find(s=>s.comparison?.id==='seated-study').comparison;
  const key=createReferenceScene(presetById.get(lesson.presetId),lesson).lights[0];
  assert.equal(key.z,1.65);assert.equal(key.target[2],1.25);
  assert.ok(lesson.exercise.steps.some(step=>step.includes('Seated')&&step.includes('1.39 m')));
  assert.deepEqual(comparison.images.map(i=>i.src.split('/').pop()),[
    'seated-feminine.webp','seated-turn-feminine.webp','seated-masculine.webp','seated-turn-masculine.webp']);
  for(const {src} of comparison.images)
    assert.equal(readFileSync(new URL('../dist/'+src,import.meta.url)).toString('ascii',8,12),'WEBP');
});

test('the seated lean series and the clamshell eye pair have original frames for the instructed comparisons',()=>{
  for(const [lessonId,id,files] of [
    ['posing-and-light','seated-lean-study',['feminine','masculine'].flatMap(form=>['relaxed','lean','elbow'].map(pose=>'seated-'+pose+'-'+form))],
    ['clamshell-beauty','clamshell-catchlights',['catchlight-upper','catchlight-pair']]
  ]){
    const lesson=lessons.find(l=>l.id===lessonId);
    const images=lesson.sections.find(s=>s.comparison?.id===id).comparison.images;
    assert.deepEqual(images.map(img=>img.src.split('/').at(-1)),files.map(f=>f+'.webp'));
    for(const {src,alt} of images){
      assert.ok(alt.length>36);
      assert.equal(readFileSync(new URL('../dist/'+src,import.meta.url)).toString('ascii',8,12),'WEBP');
    }
  }
});
