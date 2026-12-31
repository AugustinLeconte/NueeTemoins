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
  fr: {
    name: 'Français',
    title: 'Articles sur les saints',
    desc: 'Vies de saints à lire sur Nuée de Témoins.',
    home: 'Accueil',
    all: 'Tous les articles',
    next: 'Article suivant',
    min: 'min de lecture',
    feast: 'Fête le',
    share: 'Partager',
    copied: 'Lien copié',
  },
  en: {
    name: 'English',
    title: 'Articles about the saints',
    desc: 'Lives of the saints on Nuée de Témoins.',
    home: 'Home',
    all: 'All articles',
    next: 'Next article',
    min: 'min read',
    feast: 'Feast day:',
    share: 'Share',
    copied: 'Link copied',
  },
  es: {
    name: 'Español',
    title: 'Artículos sobre los santos',
    desc: 'Vidas de santos para leer en Nuée de Témoins.',
    home: 'Inicio',
    all: 'Todos los artículos',
    next: 'Siguiente artículo',
    min: 'min de lectura',
    feast: 'Fiesta:',
    share: 'Compartir',
    copied: 'Enlace copiado',
  },
};
const DEFAULT = 'fr'; // le français reste à /articles/
const root = (l) => (l === DEFAULT ? '/articles/' : `/articles/${l}/`);

const LOGO = '<img src="/assets/images/logo.png" alt="" width="36" height="36">';

const CSS = `
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#0B1021;color:#EFF0FF;font:16px/1.7 Inter,sans-serif}
a{color:#E5B54B}
a:focus-visible,button:focus-visible{outline:2px solid #3B82F6;outline-offset:3px}
h1,h2,.brand{font-family:Cinzel,serif;color:#E5B54B;line-height:1.3}
h1{font-size:clamp(28px,5vw,36px);margin:16px 0 8px}
h2{font-size:22px;margin:32px 0 8px}
.top{border-bottom:1px solid #2B3654;background:#0E152B}
.top div{max-width:1152px;margin:auto;padding:12px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.brand{display:flex;gap:10px;align-items:center;font-size:18px;text-decoration:none}
.badge{display:flex}
.badge img{object-fit:contain}
nav.lang{display:flex;border:1px solid #2B3654;border-radius:9999px;padding:3px}
.lang a{font:600 12px/1 Inter,sans-serif;text-transform:uppercase;text-decoration:none;color:#A6AAC1;padding:8px 12px;border-radius:9999px}
.lang a[aria-current]{background:#E5B54B;color:#261900}
main{max-width:720px;margin:auto;padding:24px 16px 40px}
.back{display:inline-block;font-size:14px;text-decoration:none;padding:8px 0}
.hero{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border:1px solid #7A5E21;border-radius:16px;margin-top:16px}
.meta{color:#A6AAC1;font-size:14px;margin:0 0 24px}
.card{display:flex;gap:16px;background:#131C33;border:1px solid #2B3654;border-radius:16px;padding:16px;margin:16px 0;text-decoration:none;color:#EFF0FF;transition:border-color .15s ease-out,background .15s ease-out}
.card:hover{border-color:#7A5E21;background:#1B2644}
.card img{width:88px;height:112px;object-fit:cover;border-radius:12px;flex:none}
.card h2{font-size:19px;margin:0 0 4px}
.card p{margin:0 0 4px}
.card .meta{margin:0}
.share{margin-top:32px;background:none;border:1px solid #E5B54B;border-radius:9999px;color:#E5B54B;font:600 14px Inter,sans-serif;padding:10px 20px;cursor:pointer}
footer{max-width:720px;margin:auto;padding:24px 16px;border-top:1px solid #7A5E21;font-size:14px;display:flex;flex-wrap:wrap;gap:16px}
`;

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
<style>${CSS}</style></head><body>
<header class="top"><div>
<a class="brand" href="/"><span class="badge">${LOGO}</span>Nuée de Témoins</a>
<nav class="lang">${Object.entries(alt)
  .map(
    ([l, u]) =>
      `<a href="${u}" lang="${l}" title="${LANGS[l].name}"${l === lang ? ' aria-current="page"' : ''}>${l}</a>`,
  )
  .join('')}</nav>
</div></header>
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
      const minutes = Math.max(1, Math.round(md.split(/\s+/).length / 200));
      return { ...meta, slug, minutes, path: `${root(lang)}${slug}/`, html: marked.parse(md) };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

// « Fête le 4 octobre · 2 min de lecture » (la fête n'apparaît que si le .md a un champ feast)
const info = (a, t) => `<p class="meta">${a.feast ? `${t.feast} ${esc(a.feast)} · ` : ''}${a.minutes} ${t.min}</p>`;

const shareButton = (t) =>
  `<button class="share" type="button" hidden>${t.share}</button>
<script>
const b = document.querySelector('.share');
if (navigator.share || navigator.clipboard) b.hidden = false;
b.onclick = async () => {
  try {
    if (navigator.share) await navigator.share({ title: document.title, url: location.href });
    else { await navigator.clipboard.writeText(location.href); b.textContent = '${t.copied}'; }
  } catch {}
};
</script>`;

const all = Object.fromEntries(Object.keys(LANGS).map((l) => [l, read(l)]));
const urls = ['/'];
const indexes = Object.fromEntries(Object.keys(LANGS).map((l) => [l, root(l)]));

for (const [lang, articles] of Object.entries(all)) {
  const t = LANGS[lang];
  articles.forEach((a, i) => {
    // même nom de fichier = même article dans une autre langue
    const alt = Object.fromEntries(
      Object.entries(all).flatMap(([l, list]) => list.filter((x) => x.slug === a.slug).map((x) => [l, x.path])),
    );
    const next = articles.length > 1 ? articles[(i + 1) % articles.length] : null;
    write(
      a.path,
      page(
        lang,
        a.title,
        a.description,
        a.path,
        alt,
        `<a class="back" href="${root(lang)}">← ${t.all}</a>
${a.image ? `<img class="hero" src="${esc(a.image)}" alt="">` : ''}
<article><h1>${esc(a.title)}</h1>${info(a, t)}${a.html}</article>
${shareButton(t)}
${next ? `<h2>${t.next}</h2><a class="card" href="${next.path}">${esc(next.title)}</a>` : ''}`,
      ),
    );
    urls.push(a.path);
  });
  write(
    root(lang),
    page(
      lang,
      t.title,
      t.desc,
      root(lang),
      indexes,
      `<a class="back" href="/">← ${t.home}</a><h1>${t.title}</h1>` +
        articles
          .map(
            (a) =>
              `<a class="card" href="${a.path}">${a.image ? `<img src="${esc(a.image)}" alt="">` : ''}<div><h2>${esc(a.title)}</h2><p>${esc(a.description)}</p>${info(a, t)}</div></a>`,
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
