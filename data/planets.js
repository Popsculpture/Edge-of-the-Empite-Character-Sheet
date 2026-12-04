'use strict';
window.SW = window.SW || {};

// Worlds for the Profile's galaxy map journal, placed by their square on the
// standard galaxy grid (columns A to U west to east, rows 1 to 21 north to
// south). A world the player names that is not here is still logged; the map
// puts it somewhere out past the Rim as uncharted.
window.SW.planets = [
  { name: 'Coruscant',   grid: 'L-9',  region: 'Core Worlds' },
  { name: 'Chandrila',   grid: 'L-9',  region: 'Core Worlds' },
  { name: 'Alderaan',    grid: 'M-10', region: 'Core Worlds' },
  { name: 'Corellia',    grid: 'M-11', region: 'Core Worlds' },
  { name: 'Ord Mantell', grid: 'L-7',  region: 'Mid Rim' },
  { name: 'Kashyyyk',    grid: 'P-9',  region: 'Mid Rim' },
  { name: 'Trandosha',   grid: 'P-9',  region: 'Mid Rim' },
  { name: 'Naboo',       grid: 'O-17', region: 'Mid Rim' },
  { name: 'Bothawui',    grid: 'R-14', region: 'Mid Rim' },
  { name: 'Dantooine',   grid: 'L-4',  region: 'Outer Rim' },
  { name: 'Yavin',       grid: 'P-6',  region: 'Outer Rim' },
  { name: 'Mon Cala',    grid: 'U-6',  region: 'Outer Rim' },
  { name: 'Felucia',     grid: 'R-6',  region: 'Outer Rim' },
  { name: 'Dathomir',    grid: 'O-5',  region: 'Outer Rim' },
  { name: 'Mandalore',   grid: 'O-7',  region: 'Outer Rim' },
  { name: 'Kessel',      grid: 'T-10', region: 'Outer Rim' },
  { name: 'Nal Hutta',   grid: 'S-12', region: 'Hutt Space' },
  { name: 'Nar Shaddaa', grid: 'S-12', region: 'Hutt Space' },
  { name: 'Kamino',      grid: 'S-15', region: 'Wild Space' },
  { name: 'Tatooine',    grid: 'R-16', region: 'Outer Rim' },
  { name: 'Geonosis',    grid: 'R-16', region: 'Outer Rim' },
  { name: 'Rodia',       grid: 'R-16', region: 'Outer Rim' },
  { name: 'Ryloth',      grid: 'R-17', region: 'Outer Rim' },
  { name: 'Sullust',     grid: 'M-17', region: 'Outer Rim' },
  { name: 'Eriadu',      grid: 'M-18', region: 'Outer Rim' },
  { name: 'Utapau',      grid: 'N-19', region: 'Outer Rim' },
  { name: 'Mustafar',    grid: 'L-19', region: 'Outer Rim' },
  { name: 'Dagobah',     grid: 'M-19', region: 'Outer Rim' },
  { name: 'Hoth',        grid: 'K-18', region: 'Outer Rim' },
  { name: 'Bespin',      grid: 'K-18', region: 'Outer Rim' },
  { name: 'Endor',       grid: 'H-16', region: 'Outer Rim' },
  { name: 'Ilum',        grid: 'G-7',  region: 'Unknown Regions' },
];
