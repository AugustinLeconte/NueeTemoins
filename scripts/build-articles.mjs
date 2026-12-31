// Génère des pages HTML statiques (lisibles sans JavaScript) après le build Angular.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { marked } from 'marked';

const OUT = process.argv[2] ?? 'www'; // dossier publié par Netlify
const SITE = (process.env.URL ?? 'http://localhost:3000').replace(/\/$/, ''); // URL est fournie par Netlify
const SRC = 'content/articles';
// À ADAPTER : les vraies routes de tes pages légales
const LINKS = [
  ['Mentions légales', '/mentions-legales'],
  ['Conditions', '/conditions'],
  ['Confidentialité', '/confidentialite'],
  ['Contact', '/contact'],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Pour ajouter une langue : une ligne ici + un dossier content/articles/<code>/
const LANGS = {
  fr: { name: 'Français', title: 'Articles sur les saints', desc: 'Vies de saints à lire sur Nuée de Témoins.' },
  en: { name: 'English', title: 'Articles about the saints', desc: 'Lives of the saints on Nuée de Témoins.' },
  es: { name: 'Español', title: 'Artículos sobre los santos', desc: 'Vidas de santos para leer en Nuée de Témoins.' },
};
const DEFAULT = 'fr'; // le français reste à /articles/
const root = (l) => (l === DEFAULT ? '/articles/' : `/articles/${l}/`);

// alt = { fr: '/chemin/', en: '/chemin/' } : les traductions de la page
const page = (lang, title, description, path, alt, body) => `<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${Object.entries(alt)
  .map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${u}">`)
  .join('')}
<title>${esc(title)} | Nuée de Témoins</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Inter:wght@400;600&display=swap">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3823934509908364" crossorigin="anonymous"></script>
<style>
body{margin:0;background:#0B1021;color:#EFF0FF;font:16px/1.7 Inter,sans-serif}
header,main,footer{max-width:68ch;margin:auto;padding:16px}
h1,h2,header a{font-family:Cinzel,serif;color:#E5B54B;line-height:1.3}
a{color:#E5B54B} header>a{text-decoration:none;font-size:20px}
.card{background:#131C33;border:1px solid #2B3654;border-radius:16px;padding:0 16px;margin:16px 0}
footer{border-top:1px solid #7A5E21;font-size:14px;display:flex;flex-wrap:wrap;gap:16px}
</style></head><body>
<header><a href="/">Nuée de Témoins</a> · <a href="${root(lang)}">Articles</a>
<nav>${Object.entries(alt)
  .map(([l, u]) => `<a href="${u}" lang="${l}">${LANGS[l].name}</a>`)
  .join(' | ')}</nav></header>
<main>${body}</main>
<footer>${LINKS.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}</footer>
</body></html>`;

const write = (dir, html) => {
  mkdirSync(`${OUT}${dir}`, { recursive: true });
  writeFileSync(`${OUT}${dir}index.html`, html);
};

const read = (lang) =>
  (existsSync(`${SRC}/${lang}`) ? readdirSync(`${SRC}/${lang}`) : [])
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const [, head, md] = readFileSync(`${SRC}/${lang}/${file}`, 'utf8')
        .replace(/\r/g, '')
        .match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      const meta = Object.fromEntries(
        head.split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]),
      );
      const slug = file.replace('.md', '');
      return { ...meta, slug, path: `${root(lang)}${slug}/`, html: marked.parse(md) };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

const all = Object.fromEntries(Object.keys(LANGS).map((l) => [l, read(l)]));
const urls = ['/'];
const indexes = Object.fromEntries(Object.keys(LANGS).map((l) => [l, root(l)]));

for (const [lang, articles] of Object.entries(all)) {
  for (const a of articles) {
    // même nom de fichier = même article dans une autre langue
    const alt = Object.fromEntries(
      Object.entries(all).flatMap(([l, list]) => list.filter((x) => x.slug === a.slug).map((x) => [l, x.path])),
    );
    write(
      a.path,
      page(lang, a.title, a.description, a.path, alt, `<article><h1>${esc(a.title)}</h1>${a.html}</article>`),
    );
    urls.push(a.path);
  }
  const { title, desc } = LANGS[lang];
  write(
    root(lang),
    page(
      lang,
      title,
      desc,
      root(lang),
      indexes,
      `<h1>${title}</h1>` +
        articles
          .map(
            (a) =>
              `<div class="card"><h2><a href="${a.path}">${esc(a.title)}</a></h2><p>${esc(a.description)}</p></div>`,
          )
          .join(''),
    ),
  );
  urls.push(root(lang));
}

writeFileSync(
  `${OUT}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>`,
);
writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${urls.length} page(s) dans le sitemap`);
