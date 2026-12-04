import type { Context } from '@netlify/edge-functions';

const META = {
  en: {
    locale: 'en_US',
    title: 'Nuée de Témoins: collect the saints',
    description:
      'Collect saint cards, get to know them better and progress through mini-games. Join the Nuée de Témoins!',
  },
  es: {
    locale: 'es_ES',
    title: 'Nuée de Témoins: colecciona a los santos',
    description: 'Colecciona cartas de santos, conócelos mejor y progresa con minijuegos. ¡Únete a la Nuée de Témoins!',
  },
} as const;

type Lang = keyof typeof META;

const setMeta = (html: string, key: string, value: string) =>
  html.replace(new RegExp(`(<meta\\s+(?:property|name)="${key}"\\s+content=")[^"]*(")`), `$1${value}$2`);

export default async (request: Request, context: Context) => {
  const lang = new URL(request.url).searchParams.get('lang') as Lang | null;
  if (!lang || !(lang in META)) return; // français par défaut

  const response = await context.next();
  if (!(response.headers.get('content-type') ?? '').includes('text/html')) return response;

  const m = META[lang];
  let html = await response.text();

  html = html.replace('<html lang="fr">', `<html lang="${lang}">`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${m.title}</title>`);
  html = setMeta(html, 'description', m.description);
  html = setMeta(html, 'og:locale', m.locale);
  html = setMeta(html, 'og:title', m.title);
  html = setMeta(html, 'og:description', m.description);
  html = setMeta(html, 'twitter:title', m.title);
  html = setMeta(html, 'twitter:description', m.description);

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(html, { status: response.status, headers });
};

export const config = { path: '/' };
