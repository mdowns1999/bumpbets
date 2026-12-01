// Turns a YouTube link (watch?v=, youtu.be/, /shorts/, /embed/, /live/) into its
// embed URL (the plain youtube.com/embed form used on jami-downs-portfolio), or
// null if it isn't a recognizable YouTube video.
const ID = /^[\w-]{11}$/;

export function youTubeEmbedUrl(link, { autoplay = false } = {}) {
  let url;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, '');
  let id = null;
  if (host === 'youtu.be') {
    id = url.pathname.slice(1).split('/')[0];
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/)?.[1] ?? null;
  }
  if (!id || !ID.test(id)) return null;
  const params = new URLSearchParams({ rel: '0', playsinline: '1' });
  if (autoplay) params.set('autoplay', '1');
  const start = Number.parseInt(url.searchParams.get('t') ?? '', 10);
  if (start > 0) params.set('start', String(start));
  return `https://www.youtube.com/embed/${id}?${params}`;
}
