// One entry per island. An empty array shows only the Welcome igloo.
// { id, title, color, theme?, tags[], overview, images[], links: { live, github } }
// theme: 'physics' gives the island a themed set of props (see THEMES in main.js).
export default [
  {
    id: 'mikado',
    title: 'Entropy & the Mikado Universe',
    theme: 'physics',
    color: 0x9b8cff,
    tint: 0x5a3cf0, // optional deeper colour for the screen wash
    tags: ['Entropic gravity', 'Statistical mechanics', 'Simulation'],
    overview: 'Final year project investigating entropy as the origin of gravity-like attraction, using the mikado universe toy model. Two holes in a field of ray paths drift together because that leaves more arrangements free.',
    images: [],
    links: {}
  },
  {
    id: 'fusion',
    title: 'Fusion Plasma Sandbox',
    theme: 'fusion',
    color: 0xff7a45,
    tags: ['Plasma physics', 'Numerical methods', 'Simulation'],
    overview: 'Work in progress: a personal project in computational plasma physics, starting from charged-particle motion with the Boris integrator and heading towards tokamak orbits and a particle-in-cell code.',
    images: [],
    links: {}
  }
];
