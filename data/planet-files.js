'use strict';
window.SW = window.SW || {};

// A short datafile for each world on the galaxy map (data/planets.js), as it
// stands in the years around the Battle of Yavin: what the land is like, who
// holds it, and what it is known for. Written in our own words.
window.SW.planetFiles = {
  'Coruscant':   { terrain: 'One city covering the whole planet', held: 'The Empire: it is the capital', known: 'The Emperor\'s palace and the Imperial Senate sit on top of a thousand levels of city that sink, layer by layer, into a lawless undercity.' },
  'Chandrila':   { terrain: 'Rolling grassland and shallow seas', held: 'The Empire, through a quiet local government', known: 'Farms, gentle politics and old families. Mon Mothma came from here before she went into hiding.' },
  'Alderaan':    { terrain: 'Mountains and grassland', held: 'The royal House of Organa, under the Empire', known: 'A peaceful world of art and learning, until the Death Star reduced it to a field of rubble.' },
  'Corellia':    { terrain: 'Temperate land, cities and orbital shipyards', held: 'The Empire, which keeps a close eye on the yards', known: 'The Corellian Engineering Corporation builds ships here, and the world turns out some of the best pilots and smugglers in the galaxy.' },
  'Ord Mantell': { terrain: 'Rugged hills and war-scarred junk fields', held: 'Nominally the Empire; in practice, nobody', known: 'Scrap dealers, gambling dens and bounty hunters looking for work. A place to hire help or hide from it.' },
  'Kashyyyk':    { terrain: 'Forest of trees kilometres tall', held: 'The Empire, as an occupier', known: 'Homeworld of the Wookiees, many of them now forced into Imperial labour camps.' },
  'Trandosha':   { terrain: 'Dry, rugged highlands and jungle', held: 'Trandoshan clans, friendly to the Empire', known: 'Home of the reptilian Trandoshans, prized as hunters and feared as slavers, with an old feud against the Wookiees next door.' },
  'Naboo':       { terrain: 'Rolling plains, lakes and swamps', held: 'The Empire, with an elected monarch', known: 'Graceful cities above and Gungan cities beneath the water. The Emperor\'s own homeworld.' },
  'Bothawui':    { terrain: 'Temperate land and busy cities', held: 'The Bothans themselves, watched by the Empire', known: 'Heart of the Bothan SpyNet: if a secret is for sale anywhere, someone here has a price for it.' },
  'Dantooine':   { terrain: 'Open grassy plains', held: 'Nobody in particular; scattered farmers', known: 'Quiet and thinly settled. The Rebels once kept a base here and left it behind.' },
  'Yavin':       { terrain: 'A gas giant; its fourth moon is jungle', held: 'The Rebel Alliance held the moon for a time', known: 'Yavin 4\'s jungle hides ancient temples. The first Death Star was destroyed above it.' },
  'Mon Cala':    { terrain: 'Ocean, with floating and sunken cities', held: 'The Mon Calamari and Quarren, under Imperial pressure', known: 'Shipwrights whose cruisers are as much art as engineering, and whose loyalty the Empire never quite trusts.' },
  'Felucia':     { terrain: 'Humid jungle of giant fungi and plants', held: 'Nobody to speak of', known: 'Bright, strange and dangerous. Few settlers, much wildlife, and plants that would rather eat you.' },
  'Dathomir':    { terrain: 'Red-lit forests, swamps and canyons', held: 'Its own witch clans, left alone', known: 'Legends of Force-using witches keep most visitors away, and most of those who come regret it.' },
  'Mandalore':   { terrain: 'Desert, with domed cities', held: 'The Empire, which occupies it', known: 'Homeworld of the Mandalorian warrior clans and their beskar armour.' },
  'Kessel':      { terrain: 'Barren rock with a thin, poisoned air', held: 'The Empire, as a prison colony', known: 'Spice mines worked by prisoners and slaves, and the Kessel Run, the smugglers\' route out past the black holes.' },
  'Nal Hutta':   { terrain: 'Steaming swamps and bogs', held: 'The Hutt clans', known: 'Capital of Hutt Space, where the great Hutt families plot against each other in their palaces.' },
  'Nar Shaddaa': { terrain: 'A moon of nothing but towering city', held: 'The Hutts, loosely', known: 'The Smugglers\' Moon: every vice, every job and every kind of trouble, stacked a thousand storeys high.' },
  'Kamino':      { terrain: 'Endless stormy ocean, cities on stilts', held: 'The Kaminoans, keeping to themselves', known: 'Cloners whose great factories once built the Republic\'s army. The Empire no longer needs them.' },
  'Tatooine':    { terrain: 'Desert under twin suns', held: 'The Hutts, Jabba above all', known: 'Moisture farms, Tusken Raiders and Mos Eisley spaceport, a nest of smugglers and thieves far from Imperial eyes.' },
  'Geonosis':    { terrain: 'Red rock desert and spire hives', held: 'The Empire keeps everyone out', known: 'Its insect-like people built droids by the million. The foundries are silent now.' },
  'Rodia':       { terrain: 'Humid tropical swamp', held: 'Rodian clans', known: 'Home of the Rodians, a people with a long love of the hunt and plenty of bounty hunters to show for it.' },
  'Ryloth':      { terrain: 'Scorched on one side, frozen on the other', held: 'Twi\'lek clans, under Imperial thumb', known: 'Twi\'leks live in the narrow band between heat and ice. Slavers and the ryll spice trade make it a grim place.' },
  'Sullust':     { terrain: 'Volcanic ash plains and underground cities', held: 'The SoroSuub Corporation', known: 'Sullustans live in great caverns below the ash. SoroSuub runs the world like a company, which it is.' },
  'Eriadu':      { terrain: 'Industrial cities under a haze of smog', held: 'The Empire, loyally', known: 'A trade hub of the Outer Rim and home of Grand Moff Tarkin. Proud of its Imperial ties.' },
  'Utapau':      { terrain: 'Windswept plains cut by deep sinkholes', held: 'Its own peoples, quietly', known: 'Cities built down the walls of the sinkholes. Remote, calm, and easy to overlook.' },
  'Mustafar':    { terrain: 'Rivers of lava and black rock', held: 'The Empire', known: 'Mined for its minerals and spoken of with dread. Imperial ships come and go; few others do.' },
  'Dagobah':     { terrain: 'Misty swamp and twisted forest', held: 'Nobody', known: 'No cities and no ports, only swamp and creatures. Instruments go strange near it.' },
  'Hoth':        { terrain: 'Ice and snow, bitter cold', held: 'Nobody', known: 'A frozen world in a remote system, with nothing to draw anyone there. Which makes it a good place to hide.' },
  'Bespin':      { terrain: 'A gas giant with a habitable cloud layer', held: 'Cloud City\'s own administrator', known: 'Cloud City floats in the upper atmosphere, mining tibanna gas and staying out of the Empire\'s business, for now.' },
  'Endor':       { terrain: 'A forest moon of huge trees', held: 'Its native Ewoks', known: 'Remote and almost unknown, its forests home to small but fierce tribes. The Empire has taken an interest.' },
  'Ilum':        { terrain: 'Ice and frozen mountains', held: 'Nobody; the Empire mines it', known: 'Its caves once gave the Jedi their lightsaber crystals. The temple stands empty now.' },
};
