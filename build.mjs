import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('public',{recursive:true});
for(const file of ['index.html','auth.js','game.js','coach.js','kumo.svg','wood.svg','white.svg','black.svg','firebase-config.js','_routes.json']){
  await copyFile(file,'public/'+file);
}
