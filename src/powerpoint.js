// Offline PresentationML reader and writer. All geometry shares the preview's 1280 × 720 canvas.
(() => {
  'use strict';

  const MB = 1024 * 1024;
  const limits = { slides: 80, archive: 100 * MB, media: 60 * MB, xml: 6 * MB };
  const fileTypes = {
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
    wav: 'audio/wav', mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'video/mp4',
  };
  const packageType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  const open = 'http://schemas.openxmlformats.org/';
  const office = open + 'officeDocument/2006/relationships';
  const mediaNS = 'http://schemas.microsoft.com/office/2007/relationships/media';
  const namespaces = `xmlns:p="${open}presentationml/2006/main" xmlns:a="${open}drawingml/2006/main" xmlns:r="${office}"`;
  const heading = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const roles = ['title', 'subtitle', 'body'];
  const font = '微软雅黑';
  const fonts = [font, '楷体', '宋体', '黑体'];
  const extraRole = /^extra([0-9]|[12]\d|3[01])$/;
  const mediaPosition = /^EasyPPT:(left|right|bottom)(?::media(\d+))?$/;
  const decoration = /^EasyPPT:(?:landscape|animal:[a-z0-9_-]+)$/i;
  const layouts = ['cover', 'activity', 'end', 'reading', 'columns', 'simple'];
  const designNS = 'urn:haodu:slide-design:v1';
  const designURI = '{9D610BAC-22DF-4237-A424-A23D71CE9A90}';
  const emu = px => Math.round(px * 9525);
  const color = value => /^#[a-f0-9]{6}$/i.test(value) ? value.slice(1).toUpperCase() : '243742';
  const xml = value => String(value ?? '').replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const extOf = name => String(name || '').split('.').pop().toLowerCase();
  const mime = ext => Object.hasOwn(fileTypes, ext) ? fileTypes[ext] : '';
  const solid = fill => `<a:solidFill><a:srgbClr val="${color(fill)}"/></a:solidFill>`;
  const rect = '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>';
  const noLine = '<a:ln><a:noFill/></a:ln>';
  const rootGroup = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
  const tree = content => `<p:cSld><p:spTree>${rootGroup}${content}</p:spTree></p:cSld>`;
  const colorMap = '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>';
  const inheritColors = '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>';
  const relPath = path => path.replace(/([^/]+)$/, '_rels/$1.rels');

  // Keep the standalone writer usable by tools that supply their own buildScene.
  function standaloneDesign(d) {
    const result = {};
    for (const key of ['art','page']) if (typeof d[key] === 'boolean') result[key] = d[key];
    if (typeof d.background === 'string' && /^#[a-f0-9]{6}$/i.test(d.background)) result.background = d.background;
    if (typeof d.animal === 'string' && /^[a-z0-9_-]{1,64}$/i.test(d.animal) &&
        (d.animal === 'none' || !window.FIGURES || Object.hasOwn(window.FIGURES, d.animal))) result.animal = d.animal;
    if (['left','right'].includes(d.animalSide)) result.animalSide = d.animalSide;
    if (Number.isFinite(d.animalSize)) result.animalSize = d.animalSize;
    for (const [role, box] of Object.entries(d.boxes || {})) {
      if (!box || !(roles.includes(role) || role === 'media' || extraRole.test(role))) continue;
      const props = {};
      for (const key of ['x','y','w','h','size']) if (Number.isFinite(box[key])) props[key] = box[key];
      if (fonts.includes(box.font)) props.font = box.font;
      if (typeof box.color === 'string' && /^#[a-f0-9]{6}$/i.test(box.color)) props.color = box.color;
      if (['left','center','right'].includes(box.align)) props.align = box.align;
      if (typeof box.bold === 'boolean') props.bold = box.bold;
      (result.boxes ??= {})[role] = props;
    }
    return result;
  }

  // This extension contains presentation settings only. Classroom content stays
  // in the editable drawing shapes, speaker notes and embedded media.
  function designExtension(slide) {
    if (!layouts.includes(slide.layout) || !/^[a-z][a-z0-9_-]{0,31}$/i.test(slide.theme || '')) return '';
    if (window.styles && !Object.hasOwn(window.styles, slide.theme)) return '';
    const clean = typeof window.cleanDesign === 'function' ? window.cleanDesign : standaloneDesign;
    const design = clean(slide.design || {});
    return `<p:extLst><p:ext uri="${designURI}"><hd:design xmlns:hd="${designNS}" ` +
      `theme="${xml(slide.theme)}" layout="${slide.layout}" settings="${xml(JSON.stringify(design))}"/>` +
      '</p:ext></p:extLst>';
  }

  function readDesign(doc) {
    const root = doc.documentElement;
    for (const marker of doc.getElementsByTagNameNS(designNS, 'design')) {
      const ext = marker.parentElement, list = ext?.parentElement;
      if (list?.parentElement !== root || list.localName !== 'extLst' || ext.localName !== 'ext' ||
          ext.namespaceURI !== root.namespaceURI || list.namespaceURI !== root.namespaceURI ||
          attr(ext, 'uri') !== designURI) continue;
      const theme = attr(marker, 'theme'), layout = attr(marker, 'layout');
      const raw = attr(marker, 'settings');
      if (raw.length > 65536 || !/^[a-z][a-z0-9_-]{0,31}$/i.test(theme) || !layouts.includes(layout)) continue;
      try {
        const design = JSON.parse(raw);
        if (design && typeof design === 'object' && !Array.isArray(design)) return {theme, layout, design};
      } catch { /* A missing or damaged extension must not prevent reading the visible slide. */ }
    }
  }

  function transform({ x, y, w, h, rotate }) {
    if (![x, y, w, h].every(Number.isFinite) || w < 0 || h < 0) throw Error('课件中有无效的位置或尺寸。');
    const turn = rotate ? ` rot="${Math.round(rotate * 60000)}"` : '';
    return `<a:xfrm${turn}><a:off x="${emu(x)}" y="${emu(y)}"/>` +
      `<a:ext cx="${emu(w)}" cy="${emu(h)}"/></a:xfrm>`;
  }

  function geometry(o) {
    if (o.kind === 'ellipse') return '<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom>';
    if (o.kind === 'path') {
      const path = o.points.map(([x, y], i) => {
        const tag = i ? 'lnTo' : 'moveTo';
        return `<a:${tag}><a:pt x="${emu(x)}" y="${emu(y)}"/></a:${tag}>`;
      }).join('');
      return '<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="l" t="t" r="r" b="b"/>' +
        `<a:pathLst><a:path w="${Math.max(1,emu(o.w))}" h="${Math.max(1,emu(o.h))}">${path}` +
        '<a:close/></a:path></a:pathLst></a:custGeom>';
    }
    if (o.radius > 0) {
      const radius = Math.min(50000, Math.round(o.radius * 100000 / Math.min(o.w, o.h)));
      return `<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${radius}"/></a:avLst></a:prstGeom>`;
    }
    return rect;
  }

  // Use paragraphs for intentional newlines and soft breaks for visual wrapping.
  // Otherwise narrowing a text box once would freeze its line breaks on import.
  function textRows(rendered, input) {
    const lines = String(rendered ?? '').split(/\r\n?|\n/);
    const plain = () => lines.map(line => [line]);
    if (typeof input !== 'string') return plain();
    const source = input.replace(/\r\n?/g, '\n');
    const groups = [[]];
    let offset = 0;
    for (const line of lines) {
      if (!source.startsWith(line, offset)) return plain();
      groups.at(-1).push(line);
      offset += line.length;
      if (source[offset] === '\n') {
        offset++;
        groups.push([]);
      }
    }
    return offset === source.length ? groups : plain();
  }

  function textBox(o, source) {
    const align = { left: 'l', center: 'ctr', right: 'r' }[o.align] || 'l';
    const points = Math.round(o.size * 75);
    const line = Math.round(points * (o.line || 1.35));
    const props = `lang="zh-CN" sz="${points}" b="${o.bold ? 1 : 0}"`;
    const face = fonts.includes(o.font) ? o.font : font;
    const chars = `${solid(o.color)}<a:latin typeface="${face}"/><a:ea typeface="${face}"/>`;
    const style = `<a:rPr ${props}>${chars}</a:rPr>`;
    const run = text => `<a:r>${style}<a:t>${xml(text)}</a:t></a:r>`;
    const para = lines => `<a:p><a:pPr marL="0" indent="0" algn="${align}">` +
      `<a:lnSpc><a:spcPts val="${line}"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef>` +
      '<a:spcAft><a:spcPts val="0"/></a:spcAft><a:buNone/></a:pPr>' +
      lines.map(run).join(`<a:br>${style}</a:br>`) + `<a:endParaRPr ${props}>${chars}</a:endParaRPr></a:p>`;
    return '<p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr">' +
      '<a:noAutofit/></a:bodyPr><a:lstStyle/>' + textRows(o.text, source).map(para).join('') + '</p:txBody>';
  }

  function nativeShape(o, id, slide) {
    const text = o.kind === 'text';
    const extra = extraRole.exec(o.role);
    const named = text && (roles.includes(o.role) || extra);
    const source = extra ? slide.extras?.[extra[1]] : (named ? slide[o.role] : undefined);
    const name = named ? 'EasyPPT:' + o.role : (text ? 'EasyPPT:label' : o.kind) + ' ' + id;
    const fill = text ? '<a:noFill/>' : solid(o.fill);
    return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr${text ? ' txBox="1"' : ''}/>` +
      `<p:nvPr/></p:nvSpPr><p:spPr>${transform(o)}${geometry(o)}${fill}${noLine}</p:spPr>` +
      (text ? textBox(o, source) : '') + '</p:sp>';
  }

  // Both file relationships point to the same embedded bytes. The image is a local, clickable poster.
  function picture(o, id, name, poster, track, tag) {
    const action = track ? '<a:hlinkClick r:id="" action="ppaction://media"/>' : '';
    const media = track ? `<a:${track.type}File r:link="${track.file}"/><p:extLst>` +
      '<p:ext uri="{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}">' +
      `<p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" r:embed="${track.embed}"/>` +
      '</p:ext></p:extLst>' : '';
    const label = tag ? ` title="EasyPPT:${xml(tag)}"` : '';
    const crop=o.crop?`<a:srcRect l="${Math.round((o.crop.left||0)*100000)}" r="${Math.round((o.crop.right||0)*100000)}" t="${Math.round((o.crop.top||0)*100000)}"/>`:'';
    return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${xml(name)}"${label}>${action}</p:cNvPr>` +
      `<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr>${media}</p:nvPr></p:nvPicPr>` +
      `<p:blipFill><a:blip r:embed="${poster}"/>${crop}<a:stretch><a:fillRect/></a:stretch></p:blipFill>` +
      `<p:spPr>${transform(o)}${rect}${noLine}</p:spPr></p:pic>`;
  }

  function playback(tracks) {
    if(!tracks.length)return '';
    return '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">' +
      '<p:childTnLst>' + tracks.map(({type,id},i)=>`<p:${type}><p:cMediaNode vol="85000"><p:cTn id="${i+2}" fill="hold" display="0">` +
      '<p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn>' +
      `<p:tgtEl><p:spTgt spid="${id}"/></p:tgtEl></p:cMediaNode></p:${type}>`).join('') + '</p:childTnLst>' +
      '</p:cTn></p:par></p:tnLst></p:timing>';
  }

  function posterArt(type, { w, h }) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * 2));
    canvas.height = Math.max(1, Math.round(h * 2));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = type === 'audio' ? '#275c54' : '#263f49';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width, canvas.height) / 100;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#fefbea';
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = ctx.strokeStyle = '#275c54';
    if (type === 'video') {
      ctx.fill(new Path2D('M-6 -12 L13 0 L-6 12 Z'));
    } else {
      ctx.fill(new Path2D('M-15 -5 L-9 -5 L-2 -12 L-2 12 L-9 5 L-15 5 Z'));
      ctx.lineWidth = 2.7;
      ctx.lineCap = 'round';
      ctx.stroke(new Path2D('M4 -6 Q10 0 4 6 M9 -11 Q19 0 9 11'));
    }
    return canvas.toDataURL('image/png');
  }

  function notePlaceholder(type, id, notes = '') {
    const body = type === 'body';
    const y = body ? 472 : 95;
    const tag = body ? '<p:ph type="body" idx="1"/>' : '<p:ph type="sldImg"/>';
    const paras = String(notes).split(/\r\n?|\n/).map(p =>
      `<a:p><a:r><a:rPr lang="zh-CN" sz="1200"/><a:t>${xml(p)}</a:t></a:r></a:p>`).join('');
    return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${type}"/><p:cNvSpPr/><p:nvPr>${tag}</p:nvPr>` +
      `</p:nvSpPr><p:spPr>${transform({x:60,y,w:600,h:body ? 420 : 337.5})}${rect}</p:spPr>` +
      (body ? `<p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody>` : '') + '</p:sp>';
  }

  function themeXml() {
    const colors = {dk1:'182932',lt1:'FFFFFF',dk2:'244857',lt2:'F8F7EE',accent1:'2B715E',accent2:'D07052',
      accent3:'EAB758',accent4:'5987B7',accent5:'897BA7',accent6:'69996B',hlink:'275EBD',folHlink:'644782'};
    const palette = Object.entries(colors).map(([k, v]) => `<a:${k}><a:srgbClr val="${v}"/></a:${k}>`).join('');
    const faces = `<a:latin typeface="${font}"/><a:ea typeface="${font}"/><a:cs typeface="Arial"/>`;
    const ink = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
    const strokes = [9525, 19050, 28575].map(width => `<a:ln w="${width}">${ink}</a:ln>`).join('');
    const effects = '<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3);
    return `<a:theme xmlns:a="${open}drawingml/2006/main" name="昊好读"><a:themeElements>` +
      `<a:clrScheme name="课堂">${palette}</a:clrScheme><a:fontScheme name="中文"><a:majorFont>${faces}` +
      `</a:majorFont><a:minorFont>${faces}</a:minorFont></a:fontScheme><a:fmtScheme name="课堂">` +
      `<a:fillStyleLst>${ink.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${strokes}</a:lnStyleLst>` +
      `<a:effectStyleLst>${effects}</a:effectStyleLst><a:bgFillStyleLst>${ink.repeat(3)}</a:bgFillStyleLst>` +
      '</a:fmtScheme></a:themeElements></a:theme>';
  }

  function writePackage(zip, slides, meta) {
    const defaults = { rels:'application/vnd.openxmlformats-package.relationships+xml', xml:'application/xml' };
    const overrides = [];
    function part(path, type, body) {
      const format = type.includes('/') ? type : 'application/vnd.openxmlformats-officedocument.presentationml.' + type + '+xml';
      overrides.push(`<Override PartName="/${path}" ContentType="${format}"/>`);
      zip.file(path, heading + body);
    }
    function rels(path, pairs) {
      const tags = pairs.map(([type, target], i) =>
        `<Relationship Id="rId${i+1}" Type="${type.includes('/') ? type : office + '/' + type}" Target="${target}"/>`);
      zip.file(path ? relPath(path) : '_rels/.rels', heading +
        `<Relationships xmlns="${open}package/2006/relationships">${tags.join('')}</Relationships>`);
    }
    rels('', [['officeDocument','ppt/presentation.xml'],[open + 'package/2006/relationships/metadata/core-properties','docProps/core.xml']]);
    part('docProps/core.xml', 'application/vnd.openxmlformats-package.core-properties+xml',
      `<cp:coreProperties xmlns:cp="${open}package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">` +
      `<dc:title>${xml(meta.title || slides[0].title)}</dc:title><dc:creator>昊好读</dc:creator></cp:coreProperties>`);
    part('ppt/presentation.xml', 'presentation.main', `<p:presentation ${namespaces}>` +
      '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>' +
      '<p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>' +
      slides.map((_, i) => `<p:sldId id="${i+256}" r:id="rId${i+3}"/>`).join('') +
      '</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>');
    rels('ppt/presentation.xml', [['slideMaster','slideMasters/slideMaster1.xml'],['notesMaster','notesMasters/notesMaster1.xml'],
      ...slides.map((_, i) => ['slide', `slides/slide${i+1}.xml`])]);
    // Desktop PowerPoint requires the slide master and notes master to own separate theme parts.
    for (const n of [1,2]) part(`ppt/theme/theme${n}.xml`, 'application/vnd.openxmlformats-officedocument.theme+xml', themeXml());
    part('ppt/slideMasters/slideMaster1.xml', 'slideMaster', `<p:sldMaster ${namespaces}>${tree('')}${colorMap}` +
      '<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>');
    rels('ppt/slideMasters/slideMaster1.xml', [['slideLayout','../slideLayouts/slideLayout1.xml'],['theme','../theme/theme1.xml']]);
    rels('ppt/slideLayouts/slideLayout1.xml', [['slideMaster','../slideMasters/slideMaster1.xml']]);
    part('ppt/slideLayouts/slideLayout1.xml', 'slideLayout',
      `<p:sldLayout ${namespaces} type="blank" preserve="1">${tree('')}${inheritColors}</p:sldLayout>`);
    part('ppt/notesMasters/notesMaster1.xml', 'notesMaster',
      `<p:notesMaster ${namespaces}>${tree(notePlaceholder('sldImg', 2) + notePlaceholder('body', 3))}${colorMap}</p:notesMaster>`);
    rels('ppt/notesMasters/notesMaster1.xml', [['theme','../theme/theme2.xml']]);

    // Reuse repeated cover art or a shared audio file rather than copying it once per slide.
    const assets = new Map();
    function asset(key, ext, data, base64 = false) {
      if (!assets.has(key)) {
        const path = `media/asset${assets.size + 1}.${ext}`;
        assets.set(key, '../' + path);
        defaults[ext] = mime(ext);
        zip.file('ppt/' + path, data, {base64, compression:'STORE'});
      }
      return assets.get(key);
    }
    function graphic(data) {
      if (assets.has(data)) return assets.get(data);
      const header = /^data:image\/(png|jpeg|jpg|gif);base64,/i.exec(data);
      if (!header) throw Error('装饰图片须为本地 PNG 或 JPEG 格式。');
      return asset(data, header[1].toLowerCase(), data.slice(header[0].length), true);
    }
    function finish() {
      const entries = Object.entries(defaults).map(([ext, type]) => `<Default Extension="${ext}" ContentType="${type}"/>`);
      zip.file('[Content_Types].xml', heading +
        `<Types xmlns="${open}package/2006/content-types">${entries.join('')}${overrides.join('')}</Types>`);
    }
    return {part, rels, asset, graphic, finish};
  }

  async function exportDeck(slides, meta = {}) {
    if (!slides?.length || slides.length > limits.slides) throw Error('课件需有 1 至 80 页。');
    const zip = new window.JSZip();
    const pkg = writePackage(zip, slides, meta);
    for (const [i, slide] of slides.entries()) {
      const n = i + 1;
      const refs = [['slideLayout','../slideLayouts/slideLayout1.xml'],['notesSlide',`../notesSlides/notesSlide${n}.xml`]];
      const link = (kind, target) => 'rId' + refs.push([kind, target]);
      let shapes = '', hasMedia = false;
      const tracks=[];
      const scene = window.buildScene(slide, i, slides.length);
      for (const [k, o] of scene.entries()) {
        const id = k + 2;
        if (o.kind === 'landscape' || o.kind === 'animal') {
          const animal = o.kind === 'animal';
          const tag = animal ? 'animal:' + o.key : 'landscape';
          const image = pkg.graphic(animal ? o.src : o.src || window.SCENERY);
          // PowerPoint lets users rename pictures. Retain the tag in the title as well.
          shapes += picture(o, id, 'EasyPPT:' + tag, link('image', image), null, tag);
        } else if (o.kind === 'media') {
          const {file, name, type, position} = window.Layers?.byRole(slide,o.role||'media')||slide.media;
          const ext = extOf(name || file.name);
          if (!mime(ext).startsWith(type + '/') || !file?.size || file.size > limits.media)
            throw Error(`第 ${n} 页的媒体格式无效或超过 60 MB。`);
          const target = pkg.asset(file, ext, file);
          const isPic = type === 'image';
          const track = isPic ? null : {type, file:link(type, target), embed:link(mediaNS, target)};
          const poster = link('image', isPic ? target : pkg.graphic(posterArt(type, o)));
          shapes += picture(o, id, name || file.name, poster, track, (position||'right')+(o.role&&o.role!=='media'?':'+o.role:''));
          if (track) tracks.push({type,id});
          hasMedia = true;
        } else {
          shapes += nativeShape(o, id, slide);
        }
      }
      if (slide.media && !hasMedia) throw Error(`第 ${n} 页没有给媒体留出位置，调整布局后再试。`);
      const path = `ppt/slides/slide${n}.xml`;
      const notes = `ppt/notesSlides/notesSlide${n}.xml`;
      pkg.part(path, 'slide', `<p:sld ${namespaces}>${tree(shapes)}${inheritColors}${playback(tracks)}${designExtension(slide)}</p:sld>`);
      pkg.rels(path, refs);
      pkg.part(notes, 'notesSlide', `<p:notes ${namespaces}>` +
        tree(notePlaceholder('sldImg', 2) + notePlaceholder('body', 3, slide.notes)) + inheritColors + '</p:notes>');
      pkg.rels(notes, [['notesMaster','../notesMasters/notesMaster1.xml'],['slide',`../slides/slide${n}.xml`]]);
    }
    pkg.finish();
    return zip.generateAsync({type:'blob', mimeType:packageType, compression:'DEFLATE', compressionOptions:{level:5}});
  }

  const all = (node, tag) => Array.from(node?.getElementsByTagNameNS('*', tag) || []);
  const one = (node, tag) => node?.getElementsByTagNameNS('*', tag)[0];
  const attr = (node, key) => node?.getAttribute(key) || '';
  const rid = (node, key) => node?.getAttributeNS(office, key) || attr(node, 'r:' + key);

  // Read only the parts needed for classroom editing. Never navigate URLs or execute embedded objects.
  async function reader(file) {
    if (!file?.size || file.size > limits.archive) throw Error('请选择大小不超过 100 MB 的 PPTX 文件。');
    const zip = await window.JSZip.loadAsync(file).catch(() => {
      throw Error('无法读取文件，请先用 PowerPoint 或 WPS 另存为未加密的 .pptx 文件。');
    });
    if (Object.keys(zip.files).length > 6000) throw Error('课件结构过于复杂，建议只保留本课使用的页面。');
    let budget = 160 * MB;
    async function read(path, limit) {
      const item = zip.file(path);
      if (!item) throw Error('课件缺少文件，请检查原 PPTX 是否可以正常打开。');
      const sizeError = () => Error('课件解压后内容过大，请压缩图片或拆分课件。');
      const allowed = Math.min(budget, limit);
      if (item._data?.uncompressedSize > allowed) throw sizeError();
      let count = 0;
      const parts = [];
      await new Promise((resolve, reject) => {
        const stream = item.internalStream('uint8array');
        stream.on('data', chunk => {
          count += chunk.length;
          if (count > allowed) { stream.pause(); reject(sizeError()); }
          else parts.push(chunk);
        }).on('error', reject).on('end', resolve).resume();
      });
      budget -= count;
      return parts;
    }
    async function documentPart(path) {
      const parts = await read(path, limits.xml);
      const raw = await new Blob(parts).text();
      if (/<!DOCTYPE|<!ENTITY/i.test(raw)) throw Error('文件包含不支持的 XML 声明。');
      const doc = new DOMParser().parseFromString(raw, 'application/xml');
      if (one(doc,'parsererror')) throw Error('PPTX 结构损坏。请用 PowerPoint 或 WPS 另存后再导入。');
      return doc;
    }
    async function links(path) {
      const map = new Map();
      if (!zip.file(relPath(path))) return map;
      const doc = await documentPart(relPath(path));
      for (const item of all(doc,'Relationship')) {
        const target = attr(item, 'Target');
        if (!target || attr(item,'TargetMode').toLowerCase() === 'external' || /^(?:[a-z]+:|\/\/)|\\/i.test(target)) continue;
        let local;
        try {
          const url = new URL(target, 'https://archive.invalid/' + path);
          if (url.origin !== 'https://archive.invalid') continue;
          local = decodeURIComponent(url.pathname.slice(1));
        } catch { continue; }
        if (!local.startsWith('ppt/') || !zip.file(local)) continue;
        map.set(attr(item,'Id'), {path:local, type:attr(item,'Type').split('/').pop()});
      }
      return map;
    }
    return {read, documentPart, links};
  }

  function paragraphs(node, own = false) {
    const value = all(node, 'p').map(p => Array.from(p.children).map(run => {
      if (run.localName === 'br') return own ? '' : '\n';
      return all(run,'t').map(t => t.textContent).join('');
    }).join('')).join('\n');
    return own ? value : value.trim();
  }

  function slideText(doc, page, own) {
    const title = [], subtitle = [], body = [], loose = [], extras = [];
    for (const shape of all(doc,'sp')) {
      if (shape.closest('Fallback')) continue;
      const name = attr(one(shape,'cNvPr'),'name');
      const text = paragraphs(one(shape,'txBody'), own && name.startsWith('EasyPPT:'));
      const extra = name.startsWith('EasyPPT:') && extraRole.exec(name.slice(8));
      if (extra) {
        const index = Number(extra[1]);
        while (extras.length <= index) extras.push('');
        extras[index] = text;
        continue;
      }
      if (!text) continue;
      const type = attr(one(shape,'ph'),'type');
      if (name.startsWith('EasyPPT:label ') || ['hdr','ftr','sldNum','dt'].includes(type)) continue;
      if (name === 'EasyPPT:title' || ['title','ctrTitle'].includes(type)) title.push(text);
      else if (name === 'EasyPPT:subtitle' || type === 'subTitle') subtitle.push(text);
      else if (name === 'EasyPPT:body') body.push(text);
      else loose.push(text);
    }
    if (!title.length && loose.length) title.push(loose.shift());
    for (const row of all(doc,'tr')) loose.push(all(row,'tc').map(cell => paragraphs(cell)).join('  '));
    return {title:title.join(' ') || (own ? '' : `第 ${page} 页`), subtitle:subtitle.join(' '), body:body.concat(loose).join('\n'), extras};
  }

  function mediaFrame(pic, pageWidth, pageHeight) {
    const transform = one(pic,'xfrm');
    const off = one(transform,'off'), size = one(transform,'ext');
    const w = +attr(size,'cx'), h = +attr(size,'cy');
    const frame = {};
    if (w > 0 && h > 0 && w <= pageWidth*8 && h <= pageHeight*8) {
      frame.width = w / 9525;
      frame.height = h / 9525;
    }
    const label = attr(one(pic,'cNvPr'),'title');
    const match = mediaPosition.exec(label);
    const x = (+attr(off,'x') + w / 2) / pageWidth;
    const y = (+attr(off,'y') + h / 2) / pageHeight;
    if (match) frame.position = match[1];
    else if (y > 0.64 && x > 0.3 && x < 0.7) frame.position = 'bottom';
    else frame.position = off && x < 0.5 ? 'left' : 'right';
    return frame;
  }

  async function slideMedia(doc, rels, read, pageWidth, pageHeight, warn) {
    const choices = [];
    for (const pic of all(doc, 'pic')) {
      const props = one(pic, 'cNvPr');
      const name = attr(props, 'name'), label = attr(props, 'title');
      const player = one(pic, 'videoFile') || one(pic, 'audioFile') || one(pic,'wavAudioFile');
      const media = one(pic, 'media');
      // Older decks only mark the landscape in the object name. Explicit media always wins.
      if (!player && !media && !mediaPosition.test(label) && (decoration.test(label) || decoration.test(name))) continue;
      const asset = media || player ?
        rels.get(rid(media,'embed')) || rels.get(rid(player,'link')) || rels.get(rid(player,'embed')) :
        rels.get(rid(one(pic, 'blip'),'embed'));
      const ext = extOf(asset?.path), format = mime(ext);
      if (!format || !['media','image','audio','video'].includes(asset?.type)) {
        warn('已跳过外部链接或不支持的媒体。');
        continue;
      }
      const type = format.split('/')[0];
      const fileName = (extOf(name) === ext ? name : asset.path).split(/[\\/]/).pop();
      choices.push({index:Number(mediaPosition.exec(label)?.[2]||0),name:fileName, type, path:asset.path, format, frame:mediaFrame(pic, pageWidth, pageHeight)});
    }
    if (choices.length > 12) warn('本页只保留前 12 个素材。');
    choices.sort((a,b)=>a.index-b.index);
    const items=[];
    for (const choice of choices.slice(0,12)) {
      const {name, type, path, format, frame} = choice;
      try {
        const file = new File(await read(path, limits.media), name, {type:format});
        if (file.size) items.push({file, name, type, ...frame});
      } catch { warn('已跳过无法读取或超过 60 MB 的媒体。'); }
    }
    return items;
  }

  async function importDeck(file) {
    const {read, documentPart, links} = await reader(file);
    const path = 'ppt/presentation.xml';
    const presentation = await documentPart(path);
    const refs = await links(path);
    const page = one(presentation,'sldSz');
    const w = +attr(page,'cx') || emu(1280), h = +attr(page,'cy') || emu(720);
    const ids = all(one(presentation,'sldIdLst'),'sldId');
    if (!ids.length) throw Error('没有找到可导入的幻灯片。');
    const slides = [];
    slides.warnings = [];
    let bytes = 0;
    if (ids.length > limits.slides) slides.warnings.push('只导入前 80 页。');
    for (const [i, item] of ids.slice(0, limits.slides).entries()) {
      const slide = refs.get(rid(item,'id'));
      if (slide?.type !== 'slide') throw Error(`第 ${i+1} 页数据不完整。`);
      const doc = await documentPart(slide.path);
      const rels = await links(slide.path);
      const settings = readDesign(doc);
      const data = {...slideText(doc, i+1, settings), notes:'', theme:'', layout:''};
      if (settings) data.haoduDesign = settings;
      const note = Array.from(rels.values()).find(rel => rel.type === 'notesSlide');
      if (note) {
        const notes = await documentPart(note.path);
        data.notes = all(notes,'sp').filter(s => attr(one(s,'ph'),'type') === 'body').map(paragraphs).join('\n');
      }
      const warn = message => {
        const text = `第 ${i+1} 页${message}`;
        if (!slides.warnings.includes(text)) slides.warnings.push(text);
      };
      const media = await slideMedia(doc, rels, read, w, h, warn);
      for(const item of media){
        if(bytes+item.file.size>90*MB){warn('素材总量超出 90 MB，已跳过部分文件。');continue}
        bytes+=item.file.size;
        if(!data.media)data.media=item;else (data.attachments??=[]).push(item);
      }
      if (one(doc,'chart') || one(doc,'oleObj') || one(doc,'relIds')) warn('未导入图表或嵌入对象。');
      if(!settings){
        const tip=window.External?.read(doc,data,w,h);
        if(tip&&!slides.warnings.includes(tip))slides.warnings.push(tip);
      }
      slides.push(data);
    }
    return slides;
  }

  window.PPT = {exportDeck, importDeck};
})();
