// node build.mjs -> one offline document. No package install or network access.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = path => readFileSync(path, 'utf8');
const images = Object.fromEntries(['bamboo','peach','indigo','sunrise','ink','lake','autumn','snow','sea','festival',
  'gala','party','lion','moon','national','pledge','history','service','watch','river','meadow','forest','campus','science','study','space'].map(key =>
  [key, 'data:image/jpeg;base64,' + readFileSync('assets/' + key + '.jpg').toString('base64')]));
const animals={},ratios={};
for (const id of 'pony ox squirrel rabbit fox crow frog cat elephant duck goose swallow tiger monkey fish butterfly tadpole bird'.split(' ')){
  const raw=readFileSync('assets/animals/'+id+'.png');
  animals[id]='data:image/png;base64,'+raw.toString('base64');
  ratios[id]=raw.readUInt32BE(16)/raw.readUInt32BE(20);
}
const scripts = [
  'window.ART=' + JSON.stringify(images) + ';window.SCENERY=ART.bamboo;',
  'window.ANIMALS='+JSON.stringify(animals)+';window.RATIOS='+JSON.stringify(ratios)+';',
  ...['vendor/jszip.min.js','vendor/icons.js','data/textbooks.js','src/lesson.js','src/library.js',
    'src/graph.js','src/events.js','src/design.js','src/scene.js','src/powerpoint.js','src/io.js','src/wizard.js',
    'src/activities.js','src/editor.js','src/recovery.js','src/app.js'].map(read)
];
const html = read('src/shell.html')
 .replace('/*CSS*/', () => read('src/style.css')+'\n'+read('src/design.css')+'\n'+read('src/library.css'))
 .replace('<!--JS-->', () => scripts.map(s => '<script>\n'+s.replace(/<\/script/gi, '<\\/script')+'\n</script>').join('\n'))
 .replace('<!--NOTICE-->',() => ['vendor/JSZip-LICENSE.md','vendor/Lucide-LICENSE.txt'].map(f=>'<!--\n'+read(f).replaceAll('--','—')+'\n-->').join('\n'));
writeFileSync('昊好读.html',html);
console.log('已生成 昊好读.html', (Buffer.byteLength(html)/1024/1024).toFixed(2), 'MB');
