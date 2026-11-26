// One entry per island. Empty array = Welcome igloo only.
// {id, title, color, tags[], overview, images[], links:{live, github}}
const ph = (c, t) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="${c}"/><text x="160" y="108" font-size="22" text-anchor="middle" fill="#fff" font-family="sans-serif">${t}</text></svg>`);
export default [
  { id: 'aurora', title: 'Aurora Dashboard', color: 0x4fd0ff, tags: ['React', 'D3', 'API'],
    overview: 'A live analytics dashboard with real-time charts and a themeable UI.',
    images: [ph('#3b82c4', 'Overview'), ph('#2a9d8f', 'Charts'), ph('#6a5acd', 'Settings')],
    links: { live: 'https://example.com', github: 'https://github.com' } },
  { id: 'floe', title: 'Floe Chat', color: 0xff8fb1, tags: ['Node', 'WebSocket'],
    overview: 'Lightweight team chat with threads and presence.',
    images: [ph('#d6457a', 'Threads')], links: { github: 'https://github.com' } },
  { id: 'glacier', title: 'Glacier CLI', color: 0xffd166, tags: ['Rust', 'CLI'],
    overview: 'A fast command-line tool for bundling and diffing assets.',
    images: [], links: { live: 'https://example.com' } }
];
