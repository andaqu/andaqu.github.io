/**
 * Reads the most recently added track from a public Spotify playlist ("featured")
 * and writes assets/nowplaying.json. Runs in CI via .github/workflows/nowplaying.yml.
 *
 * This uses Spotify's public embed page and oEmbed endpoint, so it needs no login.
 * (Web API refresh tokens expire 6 months after authorization, which broke this
 * in December 2026.) The playlist must stay public and in its default order:
 * new tracks are appended, so the last entry is the most recently added.
 */
const fs = require('fs');
const path = require('path');

const PLAYLIST_ID = process.env.PLAYLIST_ID || '45cbFL3DElcsC7ATDxTKpJ';
const OUT = path.join(__dirname, '..', 'assets', 'nowplaying.json');
// The embed lists only the start of a long playlist, so past this size the last
// entry may no longer be the newest track.
const EMBED_LIMIT = 100;

async function get(url, attempts = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status}): ${url}`);
      return await res.text();
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`${err.message}; retrying (${i})...`);
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
}

async function main() {
  const html = await get(`https://open.spotify.com/embed/playlist/${PLAYLIST_ID}`);
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  const tracks = match && JSON.parse(match[1])?.props?.pageProps?.state?.data?.entity?.trackList;
  if (!Array.isArray(tracks) || !tracks.length) {
    throw new Error('No tracks in the embed page: playlist private or empty, or the page format changed.');
  }
  if (tracks.length >= EMBED_LIMIT) {
    throw new Error(`Playlist has reached ${EMBED_LIMIT} tracks, so the embed may hide the newest one.`);
  }

  const track = tracks[tracks.length - 1];
  const id = (/^spotify:track:(\w+)$/.exec(track.uri) || [])[1];
  if (!id || !track.title) throw new Error(`Unexpected last entry: ${JSON.stringify(track)}`);

  const url = `https://open.spotify.com/track/${id}`;
  const oembed = JSON.parse(await get(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`));

  const payload = {
    name: track.title,
    artist: (track.subtitle || '').replace(/\u00a0/g, ' '),
    url,
    image: oembed.thumbnail_url || '',
    updated: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(payload, null, 2) + '\n');
  console.log('Wrote', OUT);
  console.log(payload);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
