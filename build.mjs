// node build.mjs -> one offline document. No package install or network access.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = path => readFileSync(path, 'utf8');
const images = Object.fromEntries(['bamboo','peach','indigo','sunrise','ink','lake'].map(key =>
  [key, 'data:image/jpeg;base64,' + readFileSync('assets/' + key + '.jpg').toString('base64')]));
const scripts = [
  'window.ART=' + JSON.stringify(images) + ';window.SCENERY=ART.bamboo;',
  ...['vendor/jszip.min.js','vendor/icons.js','data/textbooks.js','src/lesson.js',
    'src/graph.js','src/scene.js','src/powerpoint.js','src/io.js','src/wizard.js','src/editor.js','src/app.js'].map(read)
];
const html = read('src/shell.html')
 .replace('/*CSS*/', () => read('src/style.css'))
 .replace('<!--JS-->', () => scripts.map(s => '<script>\n'+s.replace(/<\/script/gi, '<\\/script')+'\n</script>').join('\n'))
 .replace('<!--NOTICE-->',() => ['vendor/JSZip-LICENSE.md','vendor/Lucide-LICENSE.txt'].map(f=>'<!--\n'+read(f).replaceAll('--','—')+'\n-->').join('\n'));
writeFileSync('昊好读.html',html);
console.log('已生成 昊好读.html', (Buffer.byteLength(html)/1024/1024).toFixed(2), 'MB');
