import {build} from 'esbuild'
import {cpSync,readFileSync,writeFileSync} from 'node:fs'
writeFileSync('docs/game.css',readFileSync('app/globals.css','utf8').replace(/url\((['"]?)\//g,'url($1./'))
cpSync('docs','dist',{recursive:true})
for(const offline of [true,false]){
 await build({entryPoints:['index.jsx'],bundle:true,minify:true,jsx:'automatic',
  define:{PAGES:JSON.stringify(offline)},outfile:(offline?'docs':'dist')+'/game.js'})
}
