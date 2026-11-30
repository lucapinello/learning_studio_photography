import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('dist/vendor',{recursive:true});
await build({entryPoints:['scripts/mesh-vendor-entry.js'],outfile:'dist/vendor/mesh-vendor.js',bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'eof'});
await build({entryPoints:['node_modules/three-mesh-bvh/src/workers/generateMeshBVH.worker.js'],outfile:'dist/vendor/mesh-bvh-worker.js',bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'eof'});
const packages=['three','three-mesh-bvh','three-gpu-pathtracer'];
writeFileSync('dist/vendor/LICENSES.txt',packages.map(name=>{
  const meta=JSON.parse(readFileSync(`node_modules/${name}/package.json`));
  let license;for(const file of ['LICENSE','LICENSE.md','LICENSE.txt']){try{license=readFileSync(`node_modules/${name}/${file}`,'utf8');break;}catch{}}
  if(!license)throw Error(`Missing license for ${name}`);
  return `${name} ${meta.version}\n${'='.repeat(60)}\n${license}`;
}).join('\n\n'));
