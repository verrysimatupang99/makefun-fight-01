export const ARENAS = [
  {
    id: 'pendopo',
    name: 'Pendopo Kabut',
    locale: 'teak pavilion above the mist volcano',
    palette: { skyTop: '#2a1b14', skyBottom: '#7a3d24', floor: '#3a2218', far: '#3f2c22', light: '#e6a84a' },
    motif: 'carved columns, lamp smoke and a volcanic horizon',
    floorLabel: 'split teak boards',
    weather: 'mist'
  },
  {
    id: 'pasar',
    name: 'Pasar Petromaks',
    locale: 'night market under pressure lanterns',
    palette: { skyTop: '#101819', skyBottom: '#50341f', floor: '#34251a', far: '#1f2a25', light: '#ffc861' },
    motif: 'awnings, food carts, swaying lamps and spice steam',
    floorLabel: 'wet market stone',
    weather: 'lanterns'
  },
  {
    id: 'dermaga',
    name: 'Dermaga Badai',
    locale: 'timber pier in a green southern squall',
    palette: { skyTop: '#122421', skyBottom: '#315a50', floor: '#2f241a', far: '#1c3633', light: '#d7e7c7' },
    motif: 'rain, black waves and a moored pinisi hull',
    floorLabel: 'salt-wet dock planks',
    weather: 'rain'
  },
  {
    id: 'candi',
    name: 'Candi Pangkalan',
    locale: 'stone temple court in late amber light',
    palette: { skyTop: '#39251c', skyBottom: '#aa6a35', floor: '#514130', far: '#4a352a', light: '#f0bc62' },
    motif: 'stepped stone, guardian statues and banyan roots',
    floorLabel: 'worn temple slabs',
    weather: 'dust'
  },
  {
    id: 'sawah',
    name: 'Sawah Purnama',
    locale: 'full-moon rice terraces after rain',
    palette: { skyTop: '#0f2020', skyBottom: '#345f4c', floor: '#263a27', far: '#1d3b34', light: '#e9e2b1' },
    motif: 'moonlit water shelves, frogs and drifting fireflies',
    floorLabel: 'muddy terrace bund',
    weather: 'fireflies'
  },
  {
    id: 'pabrik',
    name: 'Pabrik Gula',
    locale: 'retired sugar mill, belts still turning',
    palette: { skyTop: '#221a13', skyBottom: '#6c3c22', floor: '#3e2b20', far: '#2c2721', light: '#e88935' },
    motif: 'copper pipes, cane carts, fans and forge sparks',
    floorLabel: 'iron and brick mill floor',
    weather: 'sparks'
  }
];

export function arenaById(id) {
  return ARENAS.find((arena) => arena.id === id) ?? ARENAS[0];
}
