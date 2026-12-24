import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { baseRuntime, scriptsFor } from '../app/site/assets.js';
import { boot } from '../app/site/boot.js';
import { projects, projectSlug } from '../app/site/projects.js';
import { showcase, projectPreviews } from '../app/work/showcase.js';

const root = fileURLToPath(new URL('../out/', import.meta.url));
const routes = ['projects', 'services', 'contact', 'privacy'];
const htmlFiles = ['index.html', ...routes.flatMap(route => [`${route}.html`, `${route}/index.html`])];

function tags(html) {
  return [...html.matchAll(/<(a|img|source|video|link|script|meta)\b([^>]*)>/g)].map(match => {
    const attrs = Object.fromEntries([...match[2].matchAll(/([^\s=]+)\s*=\s*(["'])(.*?)\2/gs)].map(a => [a[1], a[3]]));
    return { tag: match[1], attrs };
  });
}

const source = name => readFileSync(path.join(root, name), 'utf8');
const routeFor = file => file.split(/[./]/)[0].replace(/^index$/, 'home');

test('each homepage index row links to its own project details in the same tab and shows its preview', () => {
  const home = source('index.html');
  assert.doesNotMatch(home, /works-wheel|works-register/);
  const list = home.match(/<section id="all-projects"[\s\S]*?<\/section>/)?.[0];
  assert(list);
  const entries = tags(list);
  const rows = entries.filter(({ tag }) => tag === 'a');
  const all = Object.values(projects);
  assert.equal(rows.length, all.length);
  assert.equal(new Set(rows.map(row => row.attrs.href)).size, all.length);
  const items = [...list.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)];
  assert.equal(items.length, all.length);
  all.forEach((project, index) => {
    const { href, target } = rows[index].attrs;
    assert.equal(target, undefined);
    const url = new URL(href, 'https://iamyadunand.com');
    assert.equal(url.pathname, '/projects');
    const detail = showcase.find(entry => projectSlug(entry) === url.searchParams.get('project'));
    assert.equal(detail?.title, project.title);
    const item = items[index][1];
    assert(item.includes(`>${project.title}</span>`));
    const images = tags(item).filter(({ tag }) => tag === 'img');
    assert.deepEqual(images.map(({ attrs }) => attrs.src), [project.cover ?? project.image]);
  });
});

test('The record shows 2+ years and counts every listed project once', () => {
  const home = source('index.html');
  const total = Object.keys(projects).length;
  const values = [...home.matchAll(/<p class="display record-grid__value"[^>]*>(.*?)<\/p>/g)];
  assert.equal(values[0][1], '<span data-count="2">2</span>+');
  assert.equal(values[1][1], `<span data-count="${total}">${total}</span>`);
});

test('Code and Thrive follows All projects and precedes Project notes', () => {
  const home = source('index.html');
  const order = ['workflow-title', 'record-title', 'all-projects-title', 'code-thrive-highlight-title', 'project-notes-heading', 'footer-cta-title']
    .map(id => home.indexOf(`id="${id}"`));
  assert(order.every(index => index > 0));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.deepEqual(home.split('</main>')[0].match(/A–0[5-9]/g), ['A–05', 'A–06', 'A–07', 'A–08', 'A–09']);
  assert(!home.includes('data-record-transition'));
});

test('How I work renders readable steps independently of its decorative shader', () => {
  const home = source('index.html');
  const section = home.match(/<section aria-labelledby="workflow-title"[\s\S]*?<\/section>/)[0];
  const rows = [...section.matchAll(/<li class="workflow__step">([\s\S]*?)<\/li>/g)];
  assert.deepEqual(rows.map(row => row[1].match(/<h3[^>]*>(.*?)<\/h3>/)[1]),
    ['Discover', 'Design', 'Develop', 'Deploy', 'Refine &amp; Repeat']);
  assert.doesNotMatch(section, /opacity:\s*0[;"]|visibility:\s*hidden/);

  assert.match(section, /<canvas class="workflow__canvas" aria-hidden="true"/);
});

test('project alternates come from their own galleries and exclude the initial image', () => {
  for (const project of Object.values(projects)) {
    const detail = showcase.find(entry => entry.href === project.href);
    const previews = projectPreviews(project);
    assert(previews.length, project.title);
    assert(!previews.includes(project.cover ?? project.image));
    for (const src of previews) {
      assert(src === detail.image || detail.gallery.some(item => item.src === src));
      assert(existsSync(path.join(root, src)), src);
    }
  }
});

test('the showreel offers MP4 sources (portrait on phones) and a poster', () => {
  const video = source('index.html').match(/<video[^>]*>[\s\S]*?<\/video>/)[0];
  assert.doesNotMatch(video, /\scontrols\b/i);
  for (const attribute of ['muted', 'loop', 'playsinline']) assert(video.toLowerCase().includes(attribute));
  assert.match(video, /poster="[^"]+\.webp"/);
  const sources = tags(video).filter(t => t.tag === 'source');
  assert.deepEqual(sources.map(t => t.attrs.type), ['video/mp4', 'video/mp4']);
  // The portrait cut comes first and only matches phones; everyone else falls through to the landscape reel.
  assert.match(sources[0].attrs.src, /mobile\.mp4$/);
  assert.equal(sources[0].attrs.media, '(max-width: 767px)');
  assert.equal(sources[1].attrs.media, undefined);
});

test('Project notes renders the four selected write-ups before scroll enhancement', () => {
  const section = source('index.html').match(/<section class="project-notes"[\s\S]*?<\/section>/)[0];
  assert.match(section, /A–09<\/span> Project notes/);
  const heading = section.match(/<h2 id="project-notes-heading"[^>]*>(.*?)<\/h2>/)[1];
  // BlurReveal keeps the readable heading in a screen-reader span beside its per-letter animation.
  assert.equal(heading.match(/<span class="sr-only">(.*?)<\/span>/)[1], 'The decisions behind each project.');
  assert.doesNotMatch(section, /data-tracked|aria-hidden="true" class="project-note__body"/);
  const entries = [...section.matchAll(/<li class="project-note">([\s\S]*?)<\/li>/g)];
  const keys = entries.map(([, card]) => {
    const key = card.match(/aria-controls="note-(\w+)"/)[1];
    const note = showcase.find(item => item.href === projects[key].href);
    assert(card.includes(`id="note-${key}"`));
    assert(card.includes(note.title) && card.includes(note.summary));
    return key;
  });
  assert.deepEqual(keys, ['zappo', 'codeAndThrive', 'tenorra', 'lobiatek']);
});

test('Selected projects keeps the gallery link and six distinct project destinations', () => {
  const section = source('index.html').match(/<section data-recent-work[\s\S]*?<\/section>/)[0];
  const links = tags(section).filter(({ tag }) => tag === 'a');
  const [all, ...cards] = links.slice(0, -1);
  assert.equal(links.at(-1).attrs.href, '/contact#brief');
  assert.equal(all.attrs.href, '/projects');
  assert.match(section, />View all projects<\/a>/);
  assert.doesNotMatch(section, /project-previews/);
  assert.deepEqual(cards.map(({ attrs }) => attrs.href), [
    'https://zappoapp.com/', projects.codeAndThrive.href, projects.swarp.href,
    projects.tarsx.href, projects.smoothInnerwears.href, projects.startupGrow.href,
  ]);
  for (const { attrs } of cards) {
    assert(section.includes(`<h3 id="${attrs['aria-labelledby']}"`));
    assert.equal(attrs.target, '_blank');
    assert.match(attrs.rel, /noopener/);
  }
});

test('device mockups carry through to Recent work and the gallery alongside the site captures', () => {
  const recent = source('index.html').match(/<section data-recent-work[\s\S]*?<\/section>/)[0];
  const cards = tags(recent).filter(({ attrs }) => attrs.class?.includes('project-mockup'));
  const featured = [projects.zappo, projects.codeAndThrive, projects.swarp, projects.smoothInnerwears, projects.startupGrow];
  assert.deepEqual(cards.map(({ attrs }) => attrs.src), featured.map(project => project.cover));

  const gallery = source('projects.html').split('data-project-reel')[1];
  const images = tags(gallery).filter(({ tag }) => tag === 'img');
  const websites = Object.values(projects).filter(project => project !== projects.tarsx);
  assert.equal(new Set(websites.map(project => project.cover)).size, websites.length);
  for (const project of websites) {
    assert.match(project.cover, /^\/images\/mockups\/.+\.webp$/);
    const slide = showcase.find(entry => entry.href === project.href);
    assert.equal(slide.cover, project.cover);
    assert.notEqual(slide.image, slide.cover);
    assert(images.some(({ attrs }) => attrs.src === slide.image), project.title);
    assert(images.some(({ attrs }) => attrs.src === slide.cover && attrs.alt === project.coverAlt), project.title);
  }
});

test('every exported page starts with the shared preloader stack instead of a skeleton', () => {
  for (const file of [...htmlFiles, 'work.html', 'work/index.html']) {
    const html = source(file);
    const loader = html.slice(html.indexOf('<div data-preloader='), html.indexOf('<header'));
    assert(loader.includes('class="preloader__stack"'), file);
    assert.equal([...loader.matchAll(/data-preloader-card=""/g)].length, 4, file);
    assert(loader.includes('data-preloader-count=""'), file);
    assert.doesNotMatch(loader, /skeleton/i, file);
  }
});

test('exported images, cover variants and icons use WebP and preserve logo transparency', async () => {
  const assets = new Set(showcase.flatMap(project => project.gallery.map(item => item.src)));
  for (const file of htmlFiles) {
    for (const { tag, attrs } of tags(source(file))) {
      if (tag === 'link' && attrs.rel === 'icon') {
        assert.equal(attrs.type, 'image/webp');
        assets.add(attrs.href);
      }
      if (tag !== 'img') continue;
      assets.add(attrs.src);
      for (const candidate of (attrs.srcSet ?? attrs.srcset)?.split(',') ?? []) {
        assets.add(candidate.trim().split(/\s+/)[0]);
      }
    }
  }
  for (const project of showcase) {
    if (project.fullCover) assert(assets.has(project.fullCover), project.title);
  }
  for (const src of assets) {
    assert.match(src, /\.webp$/);
    const metadata = await sharp(path.join(root, src)).metadata();
    assert.equal(metadata.format, 'webp', src);
    if (/navbar-portrait|iamyadunand_white_stroke/.test(src)) {
      assert.equal(metadata.hasAlpha, true, src);
    }
  }
});

test('the favicon retains the original white circle behind the portrait', async () => {
  const icon = tags(source('index.html')).find(({ attrs }) => attrs.rel === 'icon');
  const favicon = sharp(path.join(root, icon.attrs.href));
  const { width, height } = await favicon.metadata();
  assert.deepEqual([width, height], [1024, 1024]);
  const pixels = await favicon.ensureAlpha().raw().toBuffer();
  const sample = (x, y) => pixels.readUInt32BE((y * width + x) * 4);
  assert.equal(sample(0, 0) & 255, 0);
  // The original PNG uses #fefefe on both sides of the face.
  assert.equal(sample(128, 512), 0xfefefeff);
  assert.equal(sample(896, 512), 0xfefefeff);
});

test('all images reserve space in the exported page before loading', () => {
  for (const file of htmlFiles) {
    for (const { tag, attrs } of tags(source(file))) {
      if (tag !== 'img') continue;
      assert(Number(attrs.width) > 0 && Number(attrs.height) > 0, `${file} ${attrs.src}`);
    }
  }
});

test('loading previews never tile or show through transparent images on any page', () => {
  const stylesheet = '/assets/css/image-previews.css';
  const css = source(stylesheet);
  assert.match(css, /background-position:center;background-size:cover;background-repeat:no-repeat/);
  const transparent = new Set([
    '/images/profile/navbar-portrait.webp',
    '/images/profile/iamyadunand_white_stroke.webp',
    '/images/illustrations/codingdesk.webp',
  ]);
  const images = new Set(showcase.flatMap(project => project.gallery.map(item => item.src)));
  for (const file of htmlFiles) {
    const entries = tags(source(file));
    assert(entries.some(({ tag, attrs }) => tag === 'link' && attrs.href === stylesheet), file);
    for (const { tag, attrs } of entries) {
      if (tag === 'img') images.add(attrs.src);
    }
  }
  for (const src of images) {
    const placeholder = `img[src="${src}"]:not([data-image-ready]){background-image:`;
    assert.equal(css.includes(placeholder), !transparent.has(src), src);
  }
  for (const { image } of showcase) {
    assert(css.includes(`[data-project-preview]:has(>img[src="${image}"]){--glass-art:url(data:image/webp;base64,`), image);
  }
});

test('the project index exports a working link for every project before hydration', () => {
  const html = source('projects.html');
  const slides = tags(html).filter(({ tag, attrs }) => tag === 'a' && attrs['aria-haspopup'] === 'dialog');
  assert.equal(slides.length, Object.keys(projects).length);
  assert.deepEqual(showcase.map(p => p.title).sort(), Object.values(projects).map(p => p.title).sort());
  for (const { title, href } of showcase) {
    const slide = slides.find(({ attrs }) => attrs.href === href);
    assert(slide, title);
    assert(slide.attrs['aria-label'].includes(title), title);
    assert.equal(slide.attrs.target, '_blank', title);
  }
});

test('every Work entry has a write-up and distinct, scrollable gallery images', () => {
  for (const { title, summary, cover, coverAlt, image, gallery } of showcase) {
    assert(summary?.trim() && summary !== coverAlt, title);
    assert(gallery.length > 0, title);
    const sources = [cover, image, ...gallery.map(item => item.src)].filter(Boolean);
    assert.equal(new Set(sources).size, sources.length, title);
    for (const src of sources) assert(existsSync(path.join(root, src)), src);
    for (const { alt, width, height } of gallery) {
      assert(alt.trim() && width > 0 && height > 0, title);
    }
  }
});

test('legacy Work bookmarks serve the full Projects page with its canonical URL', () => {
  for (const file of ['projects.html', 'projects/index.html', 'work.html', 'work/index.html']) {
    const html = source(file);
    assert(html.includes('<title>Projects · Yadunand Pavithran</title>'), file);
    assert(html.includes('rel="canonical" href="https://iamyadunand.com/projects"'), file);
    assert(html.includes('<script>' + boot + '</script>'), file);
    assert.equal(tags(html).filter(({ attrs }) => attrs['aria-haspopup'] === 'dialog' && attrs['aria-label']?.startsWith('Open ')).length, showcase.length, file);
  }
});

test('every exported document loads the navigation stylesheet and schedules one shared behavior module', () => {
  for (const file of htmlFiles) {
    const html = source(file);
    const entries = tags(html);
    const scripts = entries.filter(entry => entry.tag === 'script' && entry.attrs.src).map(entry => entry.attrs.src);
    assert(scripts.some(src => src.startsWith('/_next/')), file);
    assert.equal(scripts.length, new Set(scripts).size, file);
    assert.equal(scripts.filter(src => src === '/assets/js/page-transitions.js').length, 1, file);
    assert(html.indexOf('/assets/js/page-transitions.js') < html.indexOf('</head>'), file);
    assert(html.includes(`<script>${boot}</script>`), file);

    const deferredScripts = scriptsFor(routeFor(file)).map(({ src }) => src);
    assert(deferredScripts.includes('/assets/js/footer-halftone.js'), file);
    assert.equal(deferredScripts.filter(src => src === baseRuntime).length, 1, file);
    assert(!scripts.includes(baseRuntime), 'the site runtime starts after React hydration');
    for (const src of deferredScripts) {
      assert(html.includes(src), `${file} schedules ${src}`);
      assert(existsSync(path.join(root, src)), `${file} -> ${src}`);
    }
    assert.equal(entries.filter(entry =>
      entry.tag === 'link' && entry.attrs.rel === 'stylesheet' &&
      entry.attrs.href === '/assets/css/site-navigation.css'
    ).length, 1, file);
  }
});

test('only the homepage mounts the decorative Waves canvas and renderer', () => {
  for (const file of htmlFiles) {
    const home = routeFor(file) === 'home';
    const html = source(file);
    assert.equal(html.includes('class="helix-hero__waves" aria-hidden="true"'), home, file);
    assert.equal(html.includes('/assets/js/hero-waves.js'), home, file);
  }
});

test('exported local links, fragment destinations and asset references resolve', () => {
  for (const file of htmlFiles) {
    const entries = tags(source(file));
    for (const { tag, attrs } of entries) {
      if (tag === 'a' && attrs.href?.startsWith('/') && !attrs.href.startsWith('//')) {
        assert.notEqual(new URL(attrs.href, 'https://iamyadunand.com').pathname, '/work', file);
        assert(!new URL(attrs.href, 'https://iamyadunand.com').pathname.endsWith('.html'), `${file} -> ${attrs.href}`);
      }
    }
    const references = entries.flatMap(({ attrs }) =>
      ['href', 'src', 'poster'].filter(key => attrs[key]).map(key => attrs[key]));
    for (const href of references) {
      if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href)) continue;
      const [relative, hash] = href.split('#');
      const urlPath = relative.split('?')[0];
      let target = urlPath ? path.join(root, decodeURIComponent(urlPath)) : path.join(root, file);
      if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, 'index.html');
      assert(existsSync(target), `${file} -> ${href}`);
      if (hash && target.endsWith('.html')) {
        const ids = [...readFileSync(target, 'utf8').matchAll(/(?:\s|<)id=(["'])(.*?)\1/g)].map(match => match[2]);
        assert(ids.includes(decodeURIComponent(hash)), `${file} -> ${href}`);
      }
    }
  }
});

test('shared bundle uses the installed Lenis with one instance and ticker', () => {
  const bundle = source(baseRuntime);
  const scroll = source('assets/js/site-scroll.js');
  const lenis = source('assets/vendor/lenis.js');
  const lockfile = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
  assert(bundle.includes('import Lenis from "../assets/vendor/lenis.js";'));
  assert(lenis.includes(`var version = "${lockfile.packages['node_modules/lenis'].version}"`));
  assert.equal((bundle.match(/initSiteScroll\(\{Lenis,gsap:hi,ScrollTrigger:Q\}\)/g) || []).length, 1);
  assert.equal((scroll.match(/new Lenis\(/g) || []).length, 1);
  assert.equal((scroll.match(/gsap\.ticker\.add\(tick\)/g) || []).length, 1);
  assert(scroll.includes('autoRaf: false'));
  assert(scroll.includes('syncTouch: !motion.matches'));
  assert(scroll.includes('allowNestedScroll: "smooth"'));
  assert(!scroll.includes('requestAnimationFrame(tick)'));
  assert(!bundle.includes('window.lenisVersion'));
  assert(bundle.includes('a=()=>requestSiteRefresh();return document.fonts?.ready.then(a)'));
});

test('each clean route has a static directory index, legacy alias, and canonical URL', () => {
  for (const route of routes) assert.equal(source(`${route}/index.html`), source(`${route}.html`), route);
  for (const file of htmlFiles) {
    const html = source(file);
    const route = routeFor(file);
    assert(html.includes('<main'), file);
    const canonical = tags(html).filter(({ tag, attrs }) => tag === 'link' && attrs.rel === 'canonical');
    assert.equal(canonical.length, 1, file);
    assert.equal(canonical[0].attrs.href, `https://iamyadunand.com/${route === 'home' ? '' : route}`, file);
  }
  assert.equal(source('CNAME').trim(), 'iamyadunand.com');
  assert(existsSync(path.join(root, '.nojekyll')));
});

test('every page renders light by default with a plain Support link and a footer theme switch', () => {
  for (const file of htmlFiles) {
    const html = source(file);
    assert.match(html, /<html[^>]+data-theme="light"/, file);
    const footer = html.match(/<footer[^>]*>[\s\S]*?<\/footer>/)[0];
    assert.match(footer, /class="theme-toggle"[^>]*aria-label="Switch to dark theme"/);
    assert.match(footer, /yadunand/i);
    assert.match(footer, /buymeacoffee\.com\/yadunand/);
    assert.match(footer, />Support</);
  }
});

test('every footer sits behind the call to action or the Contact form', () => {
  for (const file of htmlFiles) {
    const route = routeFor(file);
    const html = source(file);
    assert(!scriptsFor(route).some(script => script.src.endsWith('/footer-reveal.js')), file);
    assert.doesNotMatch(html, /data-footer-portal|data-footer-reveal-stage/, file);
    const panels = html.match(/<section class="portfolio-cta\b[^>]*>[\s\S]*?<\/section>/g) ?? [];
    assert.equal(panels.length, route === 'contact' ? 0 : 1, file);
    assert.equal(html.match(/\sdata-footer-backdrop=""/g)?.length, 1, file);
    if (route === 'contact') {
      assert.match(html, /<main\b[^>]*\bdata-footer-backdrop\b/, file);
      assert.match(html, /<\/main>\s*<footer\b[^>]*\bdata-profile-footer\b/, file);
    } else {
      assert.match(panels[0], /^<section\b[^>]*\bdata-footer-backdrop\b/, file);
      assert.match(html, /<\/section>\s*<footer\b[^>]*\bdata-profile-footer\b/, file);
      assert(panels[0].includes('href="/contact#brief"'), file);
      assert(panels[0].includes(route === 'projects' ? 'href="#all-projects"' : 'href="/projects"'), file);
    }
  }
});
