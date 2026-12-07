'use strict';
window.SW = window.SW || {};

// The great trade routes, each as the worlds it stops at, in order.
//   major   one of the five great routes, drawn heavier
//   risky   a hard or closed run, drawn broken
//   color   its color in the Hyperspace view and the key
window.SW.hyperlanes = [
  { id: 'run', name: 'Corellian Run', major: true, color: '#ff8a3c', stops: [
    'Coruscant', 'Ixtlar', 'Corellia', 'Tinnel IV', 'Loronar', 'Iseno', 'Denon', 'Spirana', 'Iktotch', 'Milagro', 'New Cov', 'Druckenwell',
    'Mon Gazza', 'Herdessa', 'Radnor', 'Christophsis', 'Savareen', 'Ryloth', 'Smuggler\'s Run', 'Naos'] },
  { id: 'hydian', name: 'Hydian Way', major: true, color: '#3f9bff', stops: [
    'Bonadan', 'Cadomai Prime', 'Ruuria', 'Telos IV', 'Pho Ph\'eah', 'Toprawa', 'Junction', 'Celanon', 'Taris', 'Corsin', 'Bogden', 'Paqualis III',
    'Champala', 'Uviuy Exen', 'Brentaal IV', 'Skako Minor', 'Kuat', 'Bellassa', 'Exodeen', 'Denon', 'Chardaan', 'Pax', 'Malastare', 'Darkknell',
    'Eriadu', 'Mustafar', 'Polis Massa', 'Terminus'] },
  { id: 'perlemian', name: 'Perlemian Trade Route', major: true, color: '#6fd04c', stops: [
    'Coruscant', 'Alsakan', 'Anaxes', 'Brentaal IV', 'Castell', 'Vurdon Ka', 'Chazwa', 'Tirahnn', 'Taanab', 'Lantillies', 'Roche', 'Abhean',
    'The Wheel', 'Centares', 'Columex', 'Lianna', 'Desevro', 'Makem Te', 'Quermia', 'Mon Cala'] },
  { id: 'spine', name: 'Corellian Trade Spine', major: true, color: '#ff5468', stops: [
    'Corellia', 'Hosnian Prime', 'Kelada', 'Devaron', 'Foless', 'Mechis III', 'Yag\'Dhul', 'Harrin', 'Kinyen', 'Bomis Koori IV', 'Kaal', 'Javin',
    'Gerrenthum', 'Bespin', 'Hoth', 'Manpha', 'Terminus'] },
  { id: 'rimma', name: 'Rimma Trade Route', major: true, color: '#b58cff', stops: [
    'Abregado-rae', 'Dentaal', 'Giju', 'Ghorman', 'Thyferra', 'Yag\'Dhul', 'Wroona', 'Vandelhelm', 'Woostri', 'Vondarc', 'Indupar', 'Sullust',
    'Eriadu', 'Clak\'dor VII', 'Triton', 'Sluis Van', 'Elrood', 'Karideph', 'Kal\'Shebbol'] },
  { id: 'triellus', name: 'Triellus Trade Route', color: '#1fc7c1', stops: [
    'Centares', 'Jabiim', 'Saleucami', 'Boonta', 'Sriluur', 'Klatooine', 'Kubindi', 'Formos', 'Aduba', 'Teth', 'Barab I', 'Gamorr', 'Rothana',
    'Scarif', 'Molavar', 'Geonosis', 'Tatooine', 'Enarc', 'Naboo'] },
  { id: 'trellen', name: 'Trellen Trade Route', color: '#f2c531', stops: [
    'Commenor', 'Zeltros', 'Umbara', 'Kashyyyk'] },
  { id: 'ootmian', name: 'Ootmian Pabol', color: '#c98f4e', stops: [
    'Kashyyyk', 'Randon', 'Ubrikkia', 'Kwenn', 'Nal Hutta'] },
  { id: 'gamor', name: 'Gamor Run', color: '#e87ad0', stops: [
    'Gamor', 'Daalang', 'Circumtore', 'Nal Hutta'] },
  { id: 'sleheyron', name: 'Pabol Sleheyron', color: '#a5b52f', stops: [
    'Nal Hutta', 'Nimban', 'Sleheyron', 'Kessel'] },
  { id: 'kessel', name: 'Kessel Run', risky: true, color: '#ffffff', stops: [
    'Kessel', 'Formos'] },
  { id: 'branch', name: 'Great Kashyyyk Branch', color: '#4fb08a', stops: [
    'Kashyyyk', 'Charros IV', 'Bimmisaari', 'Boonta'] },
  { id: 'randon', name: 'Randon Run', color: '#8fa6c4', stops: [
    'Lantillies', 'Togoria', 'Kashyyyk'] },
  { id: 'harrin', name: 'Harrin Trade Corridor', color: '#e5a48a', stops: [
    'Harrin', 'Pax', 'Naboo'] },
  { id: 'commenor', name: 'Commenor Run', color: '#9bdcff', stops: [
    'Brentaal IV', 'Caamas', 'Alderaan', 'Kattada', 'Commenor'] },
  { id: 'quellor', name: 'Quellor Run', color: '#d2a6ff', stops: [
    'Commenor', 'Cato Neimoidia', 'Exodeen', 'Antar', 'Gyndine', 'Mimban'] },
  { id: 'koros', name: 'Koros Trunk Line', risky: true, color: '#ffd9a0', stops: [
    'Coruscant', 'Empress Teta', 'Prakith', 'Byss'] },
  { id: 'namadii', name: 'Namadii Corridor', color: '#57b7a0', stops: [
    'Coruscant', 'Borleias', 'Palanhi', 'Bilbringi', 'Dorin', 'Ansion'] },
  { id: 'celanon', name: 'Celanon Spur', color: '#f08bb0', stops: [
    'Dorin', 'Vortex', 'Ord Mantell', 'Ithor', 'Agamar', 'Vinsoth', 'Celanon'] },
  { id: 'entralla', name: 'Entralla Route', color: '#d7c27a', stops: [
    'Ord Mantell', 'Orinda', 'Borosk', 'Yaga Minor', 'Entralla', 'Muunilinst', 'Bastion'] },
  { id: 'salin', name: 'Salin Corridor', color: '#7fa0ff', stops: [
    'Celanon', 'Phindar', 'Vjun', 'Lucazec', 'Columex'] },
  { id: 'bothan', name: 'Bothan Run', color: '#c9ced8', stops: [
    'Daalang', 'Lannik', 'Bothawui', 'Kothlis', 'Manda', 'Rishi', 'Scarif'] },
  { id: 'manda', name: 'Manda Merchant Route', color: '#b7d977', stops: [
    'Mon Gazza', 'Ando', 'Leritor', 'Manda'] },
  { id: 'gran', name: 'Great Gran Run', color: '#d88a5a', stops: [
    'Kinyen', 'Takodana', 'Cerea'] },
  { id: 'sanctuary', name: 'Sanctuary Pipeline', risky: true, color: '#a7a7ff', stops: [
    'Cerea', 'Endor', 'Bakura'] },
];

// Where each stop sits in the Hyperspace view: a little off its true place
// (never more than most of a grid square), so that every line runs level,
// upright or on the diagonal, the way a transit map's do.
window.SW.transitStops = {
  'Coruscant': [113.3, 89.5], 'Ixtlar': [120.6, 96.8], 'Corellia': [120.6, 102.8], 'Tinnel IV': [126.6, 108.8], 'Loronar': [126.6, 118.8],
  'Iseno': [126.6, 123.5], 'Denon': [130.8, 127.8], 'Spirana': [136.3, 127.8], 'Iktotch': [144, 127.8], 'Milagro': [150.2, 133.9], 'New Cov': [154, 137.8],
  'Druckenwell': [158.5, 142.3], 'Mon Gazza': [158.5, 149.2], 'Herdessa': [162.3, 152.9], 'Radnor': [165.7, 156.4], 'Christophsis': [169.1, 159.8],
  'Savareen': [172.5, 163.1], 'Ryloth': [175.9, 166.6], 'Smuggler\'s Run': [180.8, 171.5], 'Naos': [187.7, 171.5], 'Bonadan': [182, 31.5],
  'Cadomai Prime': [173, 31.5], 'Ruuria': [168.2, 31.5], 'Telos IV': [160.1, 31.5], 'Pho Ph\'eah': [153.7, 37.9], 'Toprawa': [149.8, 41.8],
  'Junction': [143.3, 48.3], 'Celanon': [143.3, 55.2], 'Taris': [134.8, 63.7], 'Corsin': [129.4, 69.1], 'Bogden': [124.1, 69.1], 'Paqualis III': [120.6, 72.5],
  'Champala': [117.2, 75.9], 'Uviuy Exen': [117.2, 79.8], 'Brentaal IV': [117.2, 84], 'Skako Minor': [117.2, 88.5], 'Kuat': [124.7, 95.9],
  'Bellassa': [124.7, 102.9], 'Exodeen': [130.7, 108.9], 'Chardaan': [130.9, 138.7], 'Pax': [131.1, 156.4], 'Malastare': [131.1, 160.4],
  'Darkknell': [131.1, 166.9], 'Eriadu': [125.7, 172.3], 'Mustafar': [113.6, 184.5], 'Polis Massa': [107.3, 190.8], 'Terminus': [100.3, 197.8],
  'Alsakan': [108.2, 84.2], 'Anaxes': [112.7, 79.7], 'Castell': [121.4, 84], 'Vurdon Ka': [127, 78.4], 'Chazwa': [133.3, 78.4], 'Tirahnn': [139.2, 72.5],
  'Taanab': [145.7, 72.5], 'Lantillies': [154.7, 72.5], 'Roche': [163, 72.5], 'Abhean': [171.1, 72.4], 'The Wheel': [176.5, 67], 'Centares': [176.5, 60.5],
  'Columex': [176.5, 55.5], 'Lianna': [176.5, 51.8], 'Desevro': [180.1, 48.2], 'Makem Te': [183.9, 44.4], 'Quermia': [188.9, 44.4], 'Mon Cala': [206, 44.4],
  'Hosnian Prime': [120.6, 111], 'Kelada': [120.6, 120.1], 'Devaron': [120.6, 123.8], 'Foless': [120.6, 128.3], 'Mechis III': [120.6, 135.5],
  'Yag\'Dhul': [117, 139], 'Harrin': [117, 142.8], 'Kinyen': [107.7, 152.1], 'Bomis Koori IV': [99.3, 160.4], 'Kaal': [99.3, 172.7], 'Javin': [107.2, 180.2],
  'Gerrenthum': [112, 175.4], 'Bespin': [107.1, 170.5], 'Hoth': [100.3, 177], 'Manpha': [100.3, 190.9], 'Abregado-rae': [104.6, 117.5],
  'Dentaal': [104.6, 121.1], 'Giju': [108.1, 124.6], 'Ghorman': [108.1, 130.1], 'Thyferra': [112.8, 134.8], 'Wroona': [121.1, 139],
  'Vandelhelm': [126.7, 144.6], 'Woostri': [126.7, 148.7], 'Vondarc': [126.7, 159.7], 'Indupar': [122.1, 164.3], 'Sullust': [122.1, 168.8],
  'Clak\'dor VII': [129.4, 172.3], 'Triton': [133.2, 176.1], 'Sluis Van': [133.2, 187.6], 'Elrood': [128.4, 192.4], 'Karideph': [128.4, 197.8],
  'Kal\'Shebbol': [128.4, 202.8], 'Jabiim': [182.5, 66.5], 'Saleucami': [187.7, 71.7], 'Boonta': [187.7, 75.4], 'Sriluur': [187.7, 79],
  'Klatooine': [187.7, 83.7], 'Kubindi': [191.3, 87.3], 'Formos': [197.7, 93.7], 'Aduba': [197.7, 107.3], 'Teth': [205.8, 115.4], 'Barab I': [205.8, 122.5],
  'Gamorr': [197.5, 130.8], 'Rothana': [192.6, 135.7], 'Scarif': [192.6, 145.4], 'Molavar': [188.8, 149.2], 'Geonosis': [176.7, 149.2],
  'Tatooine': [169.6, 149.2], 'Enarc': [152, 166.2], 'Naboo': [140.9, 166.2], 'Commenor': [135.8, 102.6], 'Zeltros': [146, 92.4], 'Umbara': [149.6, 88.8],
  'Kashyyyk': [149.6, 83.8], 'Randon': [159.5, 93.7], 'Ubrikkia': [168.2, 93.7], 'Kwenn': [172.9, 98.4], 'Nal Hutta': [186.2, 111.7], 'Gamor': [148.6, 139.6],
  'Daalang': [172.4, 116.6], 'Circumtore': [181.3, 116.6], 'Nimban': [186.2, 100.5], 'Sleheyron': [189.6, 97.1], 'Kessel': [193, 93.7],
  'Charros IV': [170, 83.8], 'Bimmisaari': [178.4, 75.4], 'Togoria': [149.6, 77.7], 'Caamas': [122.2, 89], 'Alderaan': [125.7, 92.5], 'Kattada': [130.3, 97.1],
  'Cato Neimoidia': [130.8, 102.6], 'Antar': [134.6, 112.8], 'Gyndine': [142.1, 120.3], 'Mimban': [148.5, 120.3], 'Empress Teta': [109.9, 93],
  'Prakith': [106.2, 96.7], 'Byss': [106.2, 103.1], 'Borleias': [106.7, 89.5], 'Palanhi': [99.3, 82.1], 'Bilbringi': [99.3, 77.4], 'Dorin': [95.9, 74],
  'Ansion': [89.8, 67.9], 'Vortex': [104.8, 65.2], 'Ord Mantell': [110.6, 59.4], 'Ithor': [121.3, 48.7], 'Agamar': [129.1, 48.7], 'Vinsoth': [136.8, 48.7],
  'Orinda': [110.6, 54.1], 'Borosk': [110.6, 50.1], 'Yaga Minor': [105.8, 45.3], 'Entralla': [99.3, 38.8], 'Muunilinst': [99.3, 29.5],
  'Bastion': [102.7, 26.1], 'Phindar': [151.4, 55.2], 'Vjun': [162.3, 55.3], 'Lucazec': [166.8, 55.4], 'Lannik': [172.4, 123.5], 'Bothawui': [172.4, 129.4],
  'Kothlis': [176.7, 133.8], 'Manda': [176.7, 137.5], 'Rishi': [184.6, 145.4], 'Ando': [165.1, 149.2], 'Leritor': [168.8, 145.4], 'Takodana': [99.1, 152.1],
  'Cerea': [83.5, 152.1], 'Endor': [78.8, 156.8], 'Bakura': [68, 156.8],
};

// The borders between the regions, for the star chart. Each is a ring around
// the Deep Core given as its distance out at 72 even turns, starting due
// east and going clockwise, drawn by us so that the worlds of data/planets.js
// fall on the right side of it.
window.SW.mapRegions = {
  center: [108, 103],
  rings: [
    { name: 'Deep Core', r: [12, 12.1, 12, 12, 12, 12, 12, 12.1, 12.1, 12.2, 12.2, 12.2, 12.1, 12, 11.9, 12, 12, 12.2, 12.2, 12.3, 12.3, 12.4, 12.3, 12.2, 12.2, 12.3, 12.3, 12.4, 12.4, 12.3, 12.2, 12.1, 12.1, 12, 12, 11.8, 11.7, 11.5, 11.4, 11.3, 11.1, 11.1, 11.2, 11.3, 11.4, 11.4, 11.6, 11.8, 11.9, 11.9, 12, 11.9, 12.2, 12.3, 12.3, 12.3, 12.2, 12.1, 12, 11.9, 11.9, 11.9, 11.8, 11.8, 11.6, 11.5, 11.4, 11.5, 11.6, 11.8, 11.8, 12] },
    { name: 'Core Worlds', r: [21.3, 22.2, 23.3, 24, 24.1, 22.9, 22.6, 22, 20.9, 19.9, 19.3, 19.3, 19.3, 19.4, 19.3, 19.2, 18.7, 18.2, 17.5, 16.8, 16.5, 17, 17.9, 18.8, 19.7, 20.6, 21, 21.6, 21.8, 22.2, 22.2, 22.4, 22.5, 22.7, 22.8, 23, 23, 23.2, 23.1, 23, 22.9, 22.8, 22.6, 22.5, 22.3, 22.1, 21.7, 21.1, 20.2, 19.2, 18.4, 17.6, 17, 17.2, 18.7, 20.9, 21.7, 21.9, 22.1, 23, 23.7, 23.6, 23.2, 22.8, 22.5, 22.1, 21.8, 21.3, 20.8, 19.9, 19.9, 20.4] },
    { name: 'Colonies', r: [31.2, 30.4, 29.5, 28.3, 27.2, 25.8, 26.1, 26.9, 26.3, 23.1, 22.5, 26.7, 27.3, 27, 27.3, 28, 28.8, 29.5, 30.1, 30.6, 30.9, 31.1, 31.1, 31.2, 31.2, 31.1, 30.9, 30.9, 30.7, 30.6, 30.5, 30.4, 30.4, 30.3, 30.2, 29.7, 28.9, 28.1, 27.1, 26.5, 26.4, 27, 27.8, 28.6, 29.3, 29.6, 29.7, 29.3, 29.1, 28.6, 28.1, 27.4, 26.7, 25.9, 24.9, 24.1, 23.6, 24.6, 25.1, 30.7, 37.8, 38.9, 38.4, 39.8, 40.3, 39.6, 38, 36.3, 34.9, 33.7, 32.7, 31.9] },
    { name: 'Inner Rim', r: [40.9, 39.7, 38.3, 36.9, 35.8, 35.5, 36.4, 37.9, 39.7, 41.5, 43.5, 45.5, 45.1, 44, 42.1, 40.3, 37.8, 36.9, 37.3, 38, 39, 39.8, 40.7, 41.3, 41.8, 42.1, 42.1, 42.1, 41.9, 41.7, 41.3, 40.9, 40.2, 39.4, 38.2, 36.8, 35, 33.1, 31, 29.7, 29.6, 30.9, 32.4, 33.8, 34.7, 35.2, 35, 34.4, 33.6, 32.6, 32.1, 32.8, 35.7, 37.9, 36.2, 31.1, 25.3, 27.7, 33.6, 38.8, 41, 41.9, 42.7, 44.4, 46.6, 48.1, 45.7, 43.8, 42.6, 42.4, 42.3, 41.7] },
    { name: 'Expansion Region', r: [50.9, 52.4, 53.7, 54.8, 55.8, 56.6, 56.8, 56.1, 50.7, 45.8, 46.5, 48.6, 49.1, 49.3, 48.9, 49.2, 49.6, 50, 50.2, 50.1, 50.1, 49.8, 49.3, 48.5, 47.6, 46.9, 47.3, 48.3, 49.3, 50.2, 50.9, 51.7, 52.2, 52.6, 52.8, 53, 53.2, 53.2, 53.2, 53, 52.6, 51.9, 50.9, 49.5, 47.8, 45.6, 43, 40.2, 37.6, 36, 35.8, 35.7, 38.8, 40.9, 40.7, 40, 39.8, 40.9, 42, 43.1, 44.1, 45, 46, 47.5, 49.8, 51, 49.5, 46.9, 45.7, 46.3, 47.5, 49.2] },
    { name: 'Mid Rim', r: [83.8, 83.2, 83, 83, 83.2, 82.7, 80.8, 77, 73.6, 72.3, 73.4, 74.4, 73.3, 68.9, 65.3, 59.1, 57.1, 57.8, 59.6, 61.5, 63, 63.2, 62, 57.7, 53, 50, 50.8, 53.4, 56.4, 59.3, 61.8, 63.9, 65.7, 66.9, 67.8, 68.3, 68.7, 68.9, 69, 69, 69.1, 69, 68.8, 68.6, 68.3, 67.9, 67.2, 66.3, 64.8, 62.7, 59.9, 56.5, 52.5, 48.2, 44.8, 43.1, 46.6, 52.5, 53.2, 50, 47.2, 47.9, 51, 57.1, 66.8, 80.9, 86.7, 79.5, 78.4, 80.7, 83.4, 84] },
  ],
  // West of this line nothing is settled, and little is charted.
  frontier: [[60, -12], [70, 30], [73, 58], [71, 76], [69, 92], [70.5, 108], [69, 126], [68, 144], [60, 152], [55, 170], [47, 222]],
  // Lands of their own inside the rings.
  realms: [
    { name: 'Hutt Space', at: [186, 117.5], shape: [[184, 73.2], [187, 73], [188, 76], [185.8, 78.6], [187.4, 80], [190.6, 79.8], [191, 83], [189.5, 86], [186.3, 87], [186.5, 91], [190.5, 93], [191.8, 97], [191.5, 101], [198, 106],
      [201.3, 113], [200.6, 119.5], [196, 122], [186, 121], [177, 119.5], [172.5, 115], [170, 107], [168.8, 100], [171, 95.5], [178, 94], [182, 89], [181.5, 80]] },
    { name: 'Corporate Sector', at: [189, 31], shape: [[179, 34], [182, 24], [191, 20], [200, 25], [201, 36], [193, 40], [184, 40]] },
  ],
  // The great quarters of the galaxy, and the lines between them (degrees,
  // clockwise from due east).
  quarters: [
    { name: 'The Slice', at: [194, 59] }, { name: 'New Territories', at: [159, 22] }, { name: 'Northern Dependencies', at: [88, 20] },
    { name: 'Trailing Sectors', at: [153, 192] }, { name: 'Western Reaches', at: [88, 186] }, { name: 'Unknown Regions', at: [30, 100] },
  ],
  cuts: [-36, 43, 82, -78],
};
