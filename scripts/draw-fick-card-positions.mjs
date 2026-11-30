// Original front views for the in-room two-reflector contact sheet.
import {writeFileSync} from 'node:fs';

const outputDir = new URL('../dist/assets/lessons/', import.meta.url);
const cards = [{
  file: 'side', title: 'White board beside the cheek',
  desc: 'A fixed softbox to camera left lights the sitter. A white board stands beside the shadow cheek on camera right. An arrow points from the white board to the cheek.',
  note: 'Aim the board toward the shadow cheek.',
  drawing: `<path d="M291 84l22 -15v105l-22 20z" fill="#fff" stroke="#35504a" stroke-width="2.2"/>
    <path d="M292 84l17 -12" stroke="#d9e1da" stroke-width="3"/>
    <path d="M285 126Q251 118 212 122" class="return" marker-end="url(#tip)"/>
    <text x="318" y="54" text-anchor="end">White board</text>
    <text x="180" y="236" text-anchor="middle">Front view · board upright</text>`
}, {
  file: 'low', title: 'Silver reflector below the chin',
  desc: 'From the camera, the low silver reflector is in front of the upper body with its silver surface tipped toward the chin. The softbox is in its same side position.',
  note: 'Tilt the silver until light reaches the jaw.',
  drawing: `<path d="M129 205l83 -7 23 8-82 12z" fill="#b6c5c8" stroke="#35504a" stroke-width="2.2"/>
    <path d="M145 205l51 -5m-39 10 50 -5" stroke="#edf3ef" stroke-width="1.8"/>
    <path d="M165 201Q164 175 179 154" class="return" marker-end="url(#tip)"/>
    <text x="257" y="201">Silver</text><text x="257" y="223">reflector</text>
    <text x="180" y="248" text-anchor="middle">Front view · silver surface facing up</text>`
}];
for (const card of cards) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="300" viewBox="0 0 360 300" role="img" aria-labelledby="title desc">
  <title id="title">${card.title}</title><desc id="desc">${card.desc}</desc>
  <defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0l8 4-8 4z" fill="#23756e"/></marker></defs>
  <style>text{font-family:Arial,sans-serif;font-size:18px;fill:#253c35}.return{fill:none;stroke:#23756e;stroke-width:2.6;stroke-dasharray:5 4}</style>
  <rect width="360" height="300" rx="9" fill="#f4f2eb"/>
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M174 142v16q-3 9-19 11l-18 4q-13 5-18 25l-2 9h129l-2-9q-5-20-17-25l-21-5q-13-3-14-10v-16" fill="#c49675" stroke="#67574b" stroke-width="1.6"/>
    <path d="M155 168q25 19 50 0l21 5q14 5 19 34H117q5-28 21-34z" fill="#81958c" stroke="#506b61" stroke-width="1.6"/>
    <path d="M157 107q0-32 26-33 27-1 27 31l-3 24q-3 12-13 20-10 8-19 1-13-9-17-24z" fill="#e1b996" stroke="#67574b" stroke-width="1.6"/>
    <path d="M183 104q8 6 6 16l-6 5q7 5 9 13-4 9-8 15 15-2 22-22l4-27q-4-10-16-16z" fill="#9a725c"/>
    <path d="M156 111q-6-28 13-37 29-14 43 13 5 9 0 26l-8-16q-19-1-25-8-6 9-17 12z" fill="#514b40"/>
    <path d="M164 110q5-3 11 0m15 0q5-2 11 1m-19 2-3 12 6 1m-7 11q6 2 12-1" stroke="#5a4d43" stroke-width="1.5" fill="none"/>
    <path d="M180 152q6 9 16 12l-4-7v-11q-6 8-12 6" fill="#906b57"/>
    <g transform="translate(60 97) rotate(14)"><path d="M-24-10 3-25v50l-27-14z" fill="#748078" stroke="#3e4c42" stroke-width="1.8"/><path d="M4-24v48" stroke="#b78339" stroke-width="5"/></g>
    <path d="M78 103l45 11" stroke="#b78339" stroke-width="2.2"/><path d="M121 110l7 5-8 1" fill="#b78339"/>
    <text x="21" y="62">Softbox A</text>
    ${card.drawing}
    <path d="M20 257h320" stroke="#bbc5bd"/><text x="20" y="282">${card.note}</text>
  </g>
</svg>\n`;
  writeFileSync(new URL(`fick-${card.file}-card.svg`, outputDir), svg);
}
