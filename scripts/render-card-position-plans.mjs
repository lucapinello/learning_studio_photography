// Original overhead diagrams for the in-room reflector experiment.
import { writeFileSync } from 'node:fs';

const plans = [
  { id: 'empty', name: 'No card', note: 'Leave the shadow side open.' },
  { id: 'white', name: 'White face', note: 'White face toward the cheek.', color: '#fff' },
  { id: 'black', name: 'Black face', note: 'Black face toward the cheek.', color: '#191b1a' }
];
const outputDir = new URL('../dist/assets/lessons/', import.meta.url);
for (const plan of plans) {
  // In this group, the card edge is vertical and -x is the face normal.
  // The rotation angles the face slightly rearward toward the sitter.
  const board = plan.color ? `<g transform="translate(245 108) rotate(12)">
    <rect x="-2" y="-34" width="9" height="68" rx="1" fill="#687169" stroke="#343d38" stroke-width="1.5"/>
    <path d="M-2 -32v64" stroke="${plan.color}" stroke-width="4"/>
    <path d="M-8 0h-30m0 0 7 -5m-7 5 7 5" fill="none" stroke="#186056" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </g>` : '';
  const description = plan.color
    ? `A card between the sitter and the wall on camera right. The ${plan.name.toLowerCase()} points toward the sitter’s shadow cheek. The short arrow shows the direction the card faces.`
    : 'The space between the sitter and the wall on camera right is empty. Two tape marks on the floor show where the card will stand in the next frames.';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="285" viewBox="0 0 320 285" role="img" aria-labelledby="title desc">
  <title id="title">${plan.name} beside one fixed softbox</title><desc id="desc">Overhead view with the camera below the sitter and a softbox to camera left. ${description}</desc>
  <rect width="320" height="285" rx="8" fill="#f4f2eb"/>
  <g font-family="Arial, sans-serif" fill="#263d36">
    <text x="15" y="29" font-size="18" font-weight="bold">${plan.name}</text>
    <path d="M298 54v106" stroke="#99a59f" stroke-width="7"/>
    <text x="303" y="44" font-size="14" text-anchor="end">Pale wall</text>
    <text x="154" y="61" font-size="15" text-anchor="middle">Sitter</text>
    <ellipse cx="154" cy="88" rx="35" ry="10" fill="#86988b"/>
    <ellipse cx="154" cy="89" rx="17" ry="20" fill="#d4ae8a" stroke="#65574b" stroke-width="1.4"/>
    <path d="m150 103 4 11 4 -11" fill="#d4ae8a" stroke="#65574b" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M75 156l51 -44" stroke="#956322" fill="none" stroke-width="2.3"/>
    <path d="m124 119 4 -9 -10 3" fill="#956322"/>
    <g transform="translate(58 172) rotate(-42)">
      <path d="M0 -18 0 18 -13 11 -19 4v-8l6 -7z" fill="#7a8278" stroke="#3e4b40" stroke-width="1.4"/>
      <path d="M0 -18v36" stroke="#c78e39" stroke-width="4"/>
    </g>
    <text x="16" y="205" font-size="15">Softbox A</text>
    <g transform="translate(245 108) rotate(12)" stroke="#876840" stroke-width="3">
      <path d="M-6 -39H9M-6 39H9"/>
    </g>
${board ? '    ' + board + '\n' : ''}    <text x="246" y="177" font-size="14" text-anchor="middle">Floor marks</text>
    <g fill="#3a5049"><rect x="143" y="199" width="22" height="13" rx="2"/><path d="M148 199v-6h12v6z"/></g>
    <text x="154" y="232" font-size="15" text-anchor="middle">Camera</text>
    <path d="M15 247h290" stroke="#c4c9c0"/>
    <text x="15" y="270" font-size="16">${plan.note}</text>
  </g>
</svg>\n`;
  writeFileSync(new URL('passive-card-' + plan.id + '.svg', outputDir), svg);
}
