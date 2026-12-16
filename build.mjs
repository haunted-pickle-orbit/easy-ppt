// node build.mjs -> one offline document. No package install or network access.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = path => readFileSync(path, 'utf8');
const images = Object.fromEntries(['bamboo','peach','indigo','sunrise','ink','lake','autumn','snow','sea','festival',
  'gala','party','lion','moon','national','pledge','history','service','watch','river','meadow','forest','campus','science','study','space','court','dusk','pond'].map(key =>
  [key, 'data:image/jpeg;base64,' + readFileSync('assets/' + key + '.jpg').toString('base64')]));
const figures={},ratios={};
const packs={
  animals:'pony ox squirrel rabbit fox crow frog cat elephant duck goose swallow tiger monkey fish butterfly tadpole bird',
  subjects:'lotus willow plum bambooPlant maple sunflower pine osmanthus vine sun fullMoon crescent stars rainbow rainCloud snowflake boat mountain whiteLotus dandelion pea burr pomegranate peanut grape gourd lilac',
  people:'scholar pupil sage herder farmer fisher teacher reader mother'
};
for (const [dir,items] of Object.entries(packs))for(const id of items.split(' ')){
  const raw=readFileSync('assets/'+dir+'/'+id+'.png');
  figures[id]='data:image/png;base64,'+raw.toString('base64');
  ratios[id]=raw.readUInt32BE(16)/raw.readUInt32BE(20);
}
const scripts = [
  'window.ART=' + JSON.stringify(images) + ';window.SCENERY=ART.bamboo;',
  'window.FIGURES='+JSON.stringify(figures)+';window.RATIOS='+JSON.stringify(ratios)+';',
  ...['vendor/jszip.min.js','vendor/icons.js','data/textbooks.js','src/lesson.js','src/subjects.js','src/library.js','src/tasks.js',
    'src/knowledge.js','src/graph.js','src/events.js','src/layers.js','src/design.js','src/scene.js','src/templates.js','src/external.js','src/powerpoint.js','src/io.js','src/wizard.js',
    'src/activities.js','src/editor.js','src/shelf.js','src/recovery.js','src/platform.js','src/app.js'].map(read)
];
const html = read('src/shell.html')
 .replace('/*CSS*/', () => read('src/style.css')+'\n'+read('src/design.css')+'\n'+read('src/library.css')+'\n'+read('src/platform.css'))
 .replace('<!--JS-->', () => scripts.map(s => '<script>\n'+s.replace(/<\/script/gi, '<\\/script')+'\n</script>').join('\n'))
 .replace('<!--NOTICE-->',() => ['vendor/JSZip-LICENSE.md','vendor/Lucide-LICENSE.txt'].map(f=>'<!--\n'+read(f).replaceAll('--','—')+'\n-->').join('\n'));
writeFileSync('昊好读.html',html);
console.log('已生成 昊好读.html', (Buffer.byteLength(html)/1024/1024).toFixed(2), 'MB');
