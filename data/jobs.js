'use strict';
window.SW = window.SW || {};

// The Game Master's job generator (app/gmjobs.js): five tables to roll or
// pick from. All of it is this app's own writing. `short` makes a job's
// title; an opposition row also names rulebook adversaries (exact names from
// data/adversaries.js) that "Build encounter" starts a fight with: `size` is
// a minion group's size and `count` how many of that entry.
window.SW.jobTables = {
  client: { label: 'Client', secret: false, rows: [
    { text: 'A Hutt\'s majordomo who insists their employer\'s name never comes up' },
    { text: 'A freighter captain with a late shipment and a short list of friends' },
    { text: 'An Alliance quartermaster paying in half credits and half promises' },
    { text: 'A moisture farming cooperative that pooled its savings' },
    { text: 'A Corporate Sector auditor working well outside their budget line' },
    { text: 'A retired podracer with a debt coming due' },
    { text: 'A droid acting for an owner who has not been seen in months' },
    { text: 'A junior Imperial officer who needs this done off the record' },
    { text: 'A Bothan information broker trading the job for a favor later' },
    { text: 'A spaceport administrator who cannot be seen asking' },
    { text: 'An old contact of one of the crew, calling in what they are owed' },
    { text: 'An anonymous holo message with a deposit already attached' },
  ] },
  job: { label: 'Job', secret: false, rows: [
    { short: 'Smuggling run', text: 'Carry sealed cargo past a customs blockade without opening it' },
    { short: 'Extraction', text: 'Get someone out who is watched day and night' },
    { short: 'Recovery', text: 'Retrieve a data core before its other owners do' },
    { short: 'Bounty', text: 'Bring a fugitive in, alive if the full fee matters' },
    { short: 'Escort', text: 'See a nervous passenger through contested space' },
    { short: 'Salvage', text: 'Strip a derelict of its valuables before the claim lapses' },
    { short: 'Sabotage', text: 'Disable a facility so it looks like bad maintenance' },
    { short: 'Heist', text: 'Take one item from a vault during a public event' },
    { short: 'Investigation', text: 'Find out what happened to the last crew that took this contract' },
    { short: 'Defense', text: 'Hold a settlement until help or a transport arrives' },
    { short: 'Debt collection', text: 'Collect from someone who has hired protection' },
    { short: 'Relief run', text: 'Deliver medicine where landing is forbidden' },
  ] },
  site: { label: 'Site', secret: false, rows: [
    { short: 'Nar Shaddaa', text: 'The lower levels of Nar Shaddaa, where every walkway has a toll' },
    { short: 'the asteroid refinery', text: 'A mining refinery bolted to a tumbling asteroid' },
    { short: 'Mos Eisley', text: 'The docking bays and back alleys of Mos Eisley' },
    { short: 'the derelict cruiser', text: 'A derelict cruiser with some systems still running' },
    { short: 'the jungle outpost', text: 'A survey outpost the jungle is taking back' },
    { short: 'the ice station', text: 'A relay station buried in an ice field' },
    { short: 'the casino liner', text: 'A luxury casino liner between ports' },
    { short: 'the garrison town', text: 'A quiet town built around an Imperial garrison' },
    { short: 'the swoop track', text: 'The pits and stands of an illegal swoop track' },
    { short: 'the temple ruins', text: 'Ruins older than anyone local will talk about' },
    { short: 'the orbital shipyard', text: 'An orbital shipyard changing shifts' },
    { short: 'the smuggler moon', text: 'A smugglers\' haven on a moon with no name on the charts' },
  ] },
  opposition: { label: 'Opposition', secret: true, rows: [
    { text: 'Local toughs who think this is their turf', foes: [{ name: 'Street Tough', size: 4 }, { name: 'Swoop Ganger' }] },
    { text: 'An Imperial patrol on a routine sweep that stops being routine', foes: [{ name: 'Imperial Stormtrooper', size: 3 }, { name: 'Imperial Stormtrooper Sergeant' }] },
    { text: 'A rival bounty hunter after the same prize', foes: [{ name: 'Guilded Bounty Hunter' }, { name: 'Gamorrean Thug', count: 2 }] },
    { text: 'Pirates who have been tailing the crew for a while', foes: [{ name: 'Pirate Crew', size: 4 }, { name: 'Pirate Captain' }] },
    { text: 'Corporate security under orders to leave no witnesses', foes: [{ name: 'Corporate Sector Authority Security Police', size: 4 }, { name: 'Corporate Sector Authority Security Captain' }] },
    { text: 'A crime boss\'s enforcers collecting on an older arrangement', foes: [{ name: 'Aqualish Thug', size: 3 }, { name: 'Barabel Enforcer' }] },
    { text: 'Slavers who want the cargo and the crew', foes: [{ name: 'Slaver', count: 2 }, { name: 'Gamorrean Thug', count: 2 }] },
    { text: 'Provincial police, honest and badly informed', foes: [{ name: 'Provincial Law Enforcement Officer', size: 4 }, { name: 'Spaceport Security Officer' }] },
    { text: 'Something large that lives there', foes: [{ name: 'Gundark' }] },
    { text: 'A pack of hunting beasts drawn by the noise', foes: [{ name: 'Vornskr', count: 3 }] },
    { text: 'Imperial scouts with a speeder and a good vantage point', foes: [{ name: 'Stormtrooper Specialty Corps: Scout Trooper', size: 3 }, { name: 'Imperial Intelligence Agent' }] },
    { text: 'A hired assassin who is patient and already inside', foes: [{ name: 'Defel Assassin' }] },
  ] },
  complication: { label: 'Complication', secret: true, rows: [
    { text: 'The client lied about what the cargo is' },
    { text: 'A second party has paid someone on the crew\'s side to report in' },
    { text: 'The deadline moves up: there is half the time promised' },
    { text: 'The target wants to hire the crew instead, for more' },
    { text: 'An Imperial inspection arrives the same day' },
    { text: 'The crew\'s ship is impounded or boxed in while they work' },
    { text: 'Someone from a crew member\'s past is on site (check Obligation)' },
    { text: 'The only way in needs a code held by a person who has vanished' },
    { text: 'A bystander sees everything and has to be dealt with somehow' },
    { text: 'The weather or the reactor turns, and everyone has to move now' },
    { text: 'Payment depends on proof the crew will find awkward to carry' },
    { text: 'Doing the job as written will hurt people who never signed up' },
  ] },
};

// Suggested payment for the whole crew, by how rough the job is.
window.SW.jobPayBands = [
  { label: 'Easy errand', min: 500, max: 1500 },
  { label: 'Standard job', min: 2000, max: 5000 },
  { label: 'Dangerous', min: 6000, max: 12000 },
  { label: 'Desperate', min: 15000, max: 30000 },
];
