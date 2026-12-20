import {
  AdvisorId,
  AdvisorProfile,
  DecreeCard,
  EdictOption,
  EndingInfo,
  PillarKey,
} from './types';

export const ADVISORS: Record<AdvisorId, AdvisorProfile> = {
  vizier: {
    id: 'vizier',
    name: 'Vizier Karim',
    role: 'Keeper of the Seal',
    portraitAlt: 'Illustrated portrait of Vizier Karim in teal robes and gold turban',
    accentHex: '#2C7A7B',
  },
  general: {
    id: 'general',
    name: 'Commander Tariq',
    role: 'Marshal of the Gate',
    portraitAlt: 'Illustrated portrait of Commander Tariq in steel armor and crimson cloak',
    accentHex: '#9E3A3A',
  },
  merchant: {
    id: 'merchant',
    name: 'Nadia of the Guild',
    role: 'Master of Coin',
    portraitAlt: 'Illustrated portrait of guild merchant Nadia holding brass balance scales',
    accentHex: '#A67C2E',
  },
  scholar: {
    id: 'scholar',
    name: 'Astronomer Idris',
    role: 'Head of the Archive',
    portraitAlt: 'Illustrated portrait of Astronomer Idris holding a brass astrolabe',
    accentHex: '#43538F',
  },
  envoy: {
    id: 'envoy',
    name: 'Envoy Farah',
    role: 'Voice of the Borders',
    portraitAlt: 'Illustrated portrait of diplomatic envoy Farah in embroidered burgundy mantle',
    accentHex: '#7A384C',
  },
};

export const FLAG_LEGACY_TEXT: Record<string, string> = {
  bridge_built: 'Built the stone bridge linking the river provinces.',
  academy_open: 'Founded the House of Stars for scholars and engineers.',
  northern_truce: 'Signed the Cedar Truce ending years of border raids.',
  granary_expanded: 'Expanded the royal vaults that sheltered winter grain.',
  harbor_charter: 'Granted the free harbor charter opening maritime trade.',
  spies_deployed: 'Maintained a quiet network of watchers across the courts.',
  silver_mine: 'Opened the deep silver veins beyond the eastern ridge.',
  irrigation_done: 'Cut new stone canals that turned dry plains green.',
};

export const ROYAL_EDICTS: EdictOption[] = [
  {
    id: 'edict_tax',
    title: 'Royal Levy',
    summary: 'Collect a one-time merchant duty to refill the vaults.',
    target: 'treasury',
    delta: 18,
    costPillar: 'people',
    costDelta: -8,
  },
  {
    id: 'edict_granary',
    title: 'Open Cellars',
    summary: 'Buy surplus grain from coastal barges to ease shortages.',
    target: 'harvest',
    delta: 18,
    costPillar: 'treasury',
    costDelta: -8,
  },
  {
    id: 'edict_festival',
    title: 'Lantern Feast',
    summary: 'Grant a day of rest and shared tables across the square.',
    target: 'people',
    delta: 18,
    costPillar: 'harvest',
    costDelta: -8,
  },
  {
    id: 'edict_militia',
    title: 'Call the Guard',
    summary: 'Rally provincial banners to steady the frontier watch.',
    target: 'might',
    delta: 18,
    costPillar: 'treasury',
    costDelta: -8,
  },
];

export const DECREE_DECK: DecreeCard[] = [
  {
    id: 'stone_bridge',
    advisor: 'vizier',
    title: 'The River Crossing',
    prompt: 'Floods washed out the wooden ferry again. Masons offer to raise a lasting stone bridge before winter.',
    left: {
      label: 'Repair the ferry',
      stamp: 'Patch',
      effects: { treasury: 8, harvest: -6, people: -6 },
      resultNote: 'The timber holds for now, though carts wait in long lines.',
    },
    right: {
      label: 'Build the bridge',
      stamp: 'Build',
      effects: { treasury: -16, harvest: 10, people: 12 },
      setFlags: ['bridge_built'],
      resultNote: 'Caravans roll cleanly over white stone arches.',
    },
    forbiddenFlags: ['bridge_built'],
    weight: 2,
  },
  {
    id: 'bridge_toll',
    advisor: 'merchant',
    title: 'Stone Bridge Tolls',
    prompt: 'Your new stone bridge carries twice the trade expected. Guild captains ask whether to charge a crossing fee.',
    left: {
      label: 'Keep it free',
      stamp: 'Free',
      effects: { people: 12, harvest: 6, treasury: -6 },
      resultNote: 'Farmers cheer the crown as wagons cross at dawn.',
    },
    right: {
      label: 'Collect a toll',
      stamp: 'Toll',
      effects: { treasury: 16, people: -8, harvest: -4 },
      resultNote: 'Silver rings in the tollhouse chest every hour.',
    },
    requiresFlags: ['bridge_built'],
    minYear: 3,
    weight: 2,
  },
  {
    id: 'border_skirmish',
    advisor: 'general',
    title: 'Shadows at the Pass',
    prompt: 'Riders spotted iron banners probing the northern watchtower. Shall we reinforce the ridge or keep patrols quiet?',
    left: {
      label: 'Keep watch light',
      stamp: 'Hold',
      effects: { treasury: 10, might: -14, people: 4 },
      resultNote: 'The treasury breathes easy, though sentries whisper uneasily.',
    },
    right: {
      label: 'March reinforcements',
      stamp: 'Deploy',
      effects: { treasury: -12, might: 16, people: -6 },
      resultNote: 'Spearheads glint along the crest; the raiders pull back.',
    },
    forbiddenFlags: ['northern_truce'],
    weight: 2,
  },
  {
    id: 'northern_envoy',
    advisor: 'envoy',
    title: 'The Cedar Truce',
    prompt: 'The northern warden proposes five years of peace if we waive border tariffs on timber and wool.',
    left: {
      label: 'Refuse the terms',
      stamp: 'Reject',
      effects: { might: 12, treasury: 8, people: -8 },
      resultNote: 'Merchants keep their tariff margin, and the drums stay tense.',
    },
    right: {
      label: 'Sign the truce',
      stamp: 'Sign',
      effects: { might: -8, treasury: -6, people: 14, harvest: 6 },
      setFlags: ['northern_truce'],
      resultNote: 'Olive branches hang above the gatehouse.',
    },
    forbiddenFlags: ['northern_truce'],
    minYear: 2,
    weight: 2,
  },
  {
    id: 'truce_caravan',
    advisor: 'envoy',
    title: 'Timber Barges',
    prompt: 'Under the Cedar Truce, northern rafters offer cedar beams at half price to restore the citadel.',
    left: {
      label: 'Decline the cargo',
      stamp: 'Pass',
      effects: { treasury: 6, might: -4 },
      resultNote: 'The barges drift onward down the coast.',
    },
    right: {
      label: 'Buy the cedar',
      stamp: 'Acquire',
      effects: { treasury: -10, might: 12, people: 8 },
      resultNote: 'New hall roofs and watchtower gates rise cleanly.',
    },
    requiresFlags: ['northern_truce'],
    weight: 2,
  },
  {
    id: 'granary_rot',
    advisor: 'scholar',
    title: 'Damp Cellars',
    prompt: 'Heavy rains seeped into the old granaries. Building raised stone vaults costs gold, yet spares next autumn’s wheat.',
    left: {
      label: 'Air the grain',
      stamp: 'Wait',
      effects: { harvest: -14, treasury: 6 },
      resultNote: 'Workers turn sacks by candlelight, losing a tenth to damp.',
    },
    right: {
      label: 'Raise stone vaults',
      stamp: 'Fortify',
      effects: { treasury: -12, harvest: 16 },
      setFlags: ['granary_expanded'],
      resultNote: 'Dry lime-plastered vaults guard the harvest through winter.',
    },
    forbiddenFlags: ['granary_expanded'],
    weight: 2,
  },
  {
    id: 'surplus_grain',
    advisor: 'vizier',
    title: 'Overflowing Silos',
    prompt: 'Your expanded vaults are brimming with wheat. Neighbouring towns offer coin, while elders ask for free bread.',
    left: {
      label: 'Sell abroad',
      stamp: 'Export',
      effects: { harvest: -14, treasury: 16, people: -4 },
      resultNote: 'Gold barges glide home under low autumn clouds.',
    },
    right: {
      label: 'Distribute loaves',
      stamp: 'Share',
      effects: { harvest: -16, people: 14 },
      resultNote: 'Bakers light ovens before sunrise across every ward.',
    },
    requiresFlags: ['granary_expanded'],
    weight: 2,
  },
  {
    id: 'house_of_stars',
    advisor: 'scholar',
    title: 'The House of Stars',
    prompt: 'Idris seeks patronage for a school of astronomy, medicine, and hydraulics beside the western courtyard.',
    left: {
      label: 'Not this year',
      stamp: 'Delay',
      effects: { treasury: 10, people: -6 },
      resultNote: 'The blueprints roll quietly back into the chest.',
    },
    right: {
      label: 'Fund the academy',
      stamp: 'Charter',
      effects: { treasury: -14, people: 12, harvest: 8 },
      setFlags: ['academy_open'],
      resultNote: 'Lanterns glow late behind arched observatory windows.',
    },
    forbiddenFlags: ['academy_open'],
    weight: 2,
  },
  {
    id: 'canal_survey',
    advisor: 'scholar',
    title: 'Water Wheels',
    prompt: 'Scholars from your academy drafted brass-geared water wheels to double irrigation in the dry valley.',
    left: {
      label: 'Archive the notes',
      stamp: 'Shelf',
      effects: { treasury: 8, harvest: -6 },
      resultNote: 'The drawings wait patiently for a richer season.',
    },
    right: {
      label: 'Cut the canals',
      stamp: 'Irrigate',
      effects: { treasury: -12, harvest: 18, people: 8 },
      setFlags: ['irrigation_done'],
      resultNote: 'Fresh channels shimmer past terraced orchards.',
    },
    requiresFlags: ['academy_open'],
    forbiddenFlags: ['irrigation_done'],
    weight: 2,
  },
  {
    id: 'harbor_charter',
    advisor: 'merchant',
    title: 'The Eastern Pier',
    prompt: 'Foreign captains want a free harbor charter guaranteeing lower anchorage fees in exchange for steady spice routes.',
    left: {
      label: 'Protect local dues',
      stamp: 'Hold',
      effects: { might: 6, treasury: 8, people: -6 },
      resultNote: 'Harbor clerks collect high fees, though fewer sails anchor.',
    },
    right: {
      label: 'Grant the charter',
      stamp: 'Open',
      effects: { treasury: 14, harvest: 8, might: -8 },
      setFlags: ['harbor_charter'],
      resultNote: 'Masts crowd the bay with crimson and saffron pennants.',
    },
    forbiddenFlags: ['harbor_charter'],
    weight: 2,
  },
  {
    id: 'smugglers_cove',
    advisor: 'general',
    title: 'Unregistered Cargo',
    prompt: 'Night boats slip past the free harbor lanterns. Searching every hold will anger merchants yet uncover contraband.',
    left: {
      label: 'Look away',
      stamp: 'Ignore',
      effects: { treasury: 10, might: -12, people: 4 },
      resultNote: 'Coin flows swiftly, while captains grow bolder.',
    },
    right: {
      label: 'Inspect every hull',
      stamp: 'Search',
      effects: { might: 14, treasury: -10, people: -6 },
      resultNote: 'Seized blades and untaxed silk pile upon the pier.',
    },
    requiresFlags: ['harbor_charter'],
    weight: 1.5,
  },
  {
    id: 'silver_ridge',
    advisor: 'merchant',
    title: 'Eastern Silver Vein',
    prompt: 'Surveyors struck silver beneath the dry hills. Opening a royal mine promises vast bullion, though farmers fear muddy streams.',
    left: {
      label: 'Seal the shaft',
      stamp: 'Seal',
      effects: { harvest: 8, people: 8, treasury: -8 },
      resultNote: 'Clean springs still feed the valley terraces.',
    },
    right: {
      label: 'Open the mine',
      stamp: 'Excavate',
      effects: { treasury: 20, harvest: -10, people: -8 },
      setFlags: ['silver_mine'],
      resultNote: 'Mule trains carry fresh ingots under heavy escort.',
    },
    forbiddenFlags: ['silver_mine'],
    weight: 1.5,
  },
  {
    id: 'coin_debase',
    advisor: 'merchant',
    title: 'Lighter Dirhams',
    prompt: 'Shaving two grains of silver from every minted coin would settle royal debts quietly—if nobody weighs them.',
    left: {
      label: 'Keep pure coin',
      stamp: 'Honor',
      effects: { treasury: -10, people: 12 },
      resultNote: 'Market stalls accept the royal stamp without hesitation.',
    },
    right: {
      label: 'Trim the mint',
      stamp: 'Debase',
      effects: { treasury: 18, people: -14, harvest: -4 },
      resultNote: 'The vault grows heavier, yet bakeries raise prices by dusk.',
    },
    weight: 1.5,
  },
  {
    id: 'garrison_pay',
    advisor: 'general',
    title: 'Back Pay at the Wall',
    prompt: 'Veteran archers have waited two months for silver. Paying in full secures loyalty; paying in grain saves coin.',
    left: {
      label: 'Pay in grain',
      stamp: 'Rations',
      effects: { harvest: -12, might: 6, treasury: 6 },
      resultNote: 'Soldiers accept flour sacks with muted grumbling.',
    },
    right: {
      label: 'Pay in silver',
      stamp: 'Silver',
      effects: { treasury: -14, might: 14 },
      resultNote: 'Shields strike in salute across the parade yard.',
    },
    weight: 1.5,
  },
  {
    id: 'festival_dusk',
    advisor: 'vizier',
    title: 'Evening of Lanterns',
    prompt: 'The old equinox festival arrives next week. A grand feast delights citizens, though granaries feel the pull.',
    left: {
      label: 'Quiet observance',
      stamp: 'Modest',
      effects: { harvest: 8, treasury: 8, people: -10 },
      resultNote: 'Only thin candles line the palace steps.',
    },
    right: {
      label: 'Light the square',
      stamp: 'Celebrate',
      effects: { people: 16, harvest: -10, treasury: -10 },
      resultNote: 'Paper lanterns drift high above musicians and dancers.',
    },
    weight: 1.5,
  },
  {
    id: 'quiet_watchers',
    advisor: 'vizier',
    title: 'Letters in Cipher',
    prompt: 'Karim warns that whispers circulate inside the council. Funding a circle of quiet informants could expose plots early.',
    left: {
      label: 'Trust the court',
      stamp: 'Refuse',
      effects: { people: 8, treasury: 6, might: -8 },
      resultNote: 'Advisors relax beneath the open marble colonnade.',
    },
    right: {
      label: 'Appoint watchers',
      stamp: 'Watch',
      effects: { might: 12, treasury: -10, people: -10 },
      setFlags: ['spies_deployed'],
      resultNote: 'Sealed reports arrive silently before every council.',
    },
    forbiddenFlags: ['spies_deployed'],
    weight: 1.5,
  },
  {
    id: 'whispered_plot',
    advisor: 'vizier',
    title: 'Intercepted Dispatch',
    prompt: 'Your watchers intercepted a letter offering gold to a gate captain. Quietly dismiss him, or arrest him publicly?',
    left: {
      label: 'Dismiss quietly',
      stamp: 'Quiet',
      effects: { might: -6, people: 6, treasury: 6 },
      resultNote: 'The captain departs before morning without a ripple.',
    },
    right: {
      label: 'Public arrest',
      stamp: 'Trial',
      effects: { might: 12, people: -10, treasury: 8 },
      resultNote: 'The courtyard goes silent as the iron signet is broken.',
    },
    requiresFlags: ['spies_deployed'],
    weight: 1.5,
  },
  {
    id: 'locust_cloud',
    advisor: 'scholar',
    title: 'Bronze Wind',
    prompt: 'Scouts report locusts drifting over the southern orchards. Smoke fires spare half the harvest; paying beaters spares more.',
    left: {
      label: 'Light brush fires',
      stamp: 'Smoke',
      effects: { harvest: -14, people: -4 },
      resultNote: 'Dark plumes curl across the terrace hills at noon.',
    },
    right: {
      label: 'Hire field beaters',
      stamp: 'Mobilize',
      effects: { treasury: -14, harvest: 6, people: 10 },
      resultNote: 'Villagers march together with brass pans and wet banners.',
    },
    minYear: 3,
    weight: 1.5,
  },
  {
    id: 'royal_roads',
    advisor: 'merchant',
    title: 'Bandits on the High Road',
    prompt: 'Outlaws hit three spice wagons near the canyon. Sending cavalry clears the pass; buying their pledge avoids bloodshed.',
    left: {
      label: 'Send cavalry',
      stamp: 'Pursue',
      effects: { might: 10, treasury: -10, people: 4 },
      resultNote: 'Patrol flags fly proudly along the limestone bends.',
    },
    right: {
      label: 'Pay safe passage',
      stamp: 'Bargain',
      effects: { treasury: -12, might: -10, harvest: 8 },
      resultNote: 'Goods roll safely through, though commanders scowl.',
    },
    weight: 1.5,
  },
  {
    id: 'census_scroll',
    advisor: 'vizier',
    title: 'Counting the Households',
    prompt: 'The old tax rolls are twenty years out of date. A fresh census brings fair dues, though villagers dread ink and quills.',
    left: {
      label: 'Keep old rolls',
      stamp: 'Leave',
      effects: { people: 8, treasury: -10 },
      resultNote: 'The old elders thank you for sparing their records.',
    },
    right: {
      label: 'Conduct census',
      stamp: 'Count',
      effects: { treasury: 14, people: -10, harvest: 4 },
      resultNote: 'Scribes return with neat leather ledgers bound in twine.',
    },
    weight: 1.2,
  },
  {
    id: 'mercenary_offer',
    advisor: 'general',
    title: 'Swords for Hire',
    prompt: 'A wandering banner of lancers offers to guard your eastern wall for the year. Their price is steep, their discipline sharper.',
    left: {
      label: 'Send them on',
      stamp: 'Decline',
      effects: { treasury: 8, might: -10 },
      resultNote: 'Hoofbeats fade toward the desert highway.',
    },
    right: {
      label: 'Retain the banner',
      stamp: 'Hire',
      effects: { treasury: -16, might: 18, people: -6 },
      resultNote: 'Foreign standards flutter beside the royal gate.',
    },
    weight: 1.3,
  },
  {
    id: 'drought_wells',
    advisor: 'vizier',
    title: 'Shallow Wells',
    prompt: 'Summer arrived early and dry. Rationing palace gardens saves water for the commons, yet leaves noble guests murmuring.',
    left: {
      label: 'Keep palace cool',
      stamp: 'Indulge',
      effects: { people: -14, harvest: -6, treasury: 6 },
      resultNote: 'Courtyard fountains sparkle while clay jars run low.',
    },
    right: {
      label: 'Divert to town',
      stamp: 'Share',
      effects: { people: 14, harvest: 8, treasury: -8 },
      resultNote: 'Stone cisterns stay full inside every neighborhood.',
    },
    weight: 1.5,
  },
  {
    id: 'foreign_gift',
    advisor: 'envoy',
    title: 'The Amber Chest',
    prompt: 'An island prince sends chests of amber and fine silk, hinting his fleet expects exclusive access to your cedar forests.',
    left: {
      label: 'Return the gift',
      stamp: 'Decline',
      effects: { harvest: 8, might: 6, treasury: -6 },
      resultNote: 'The cedar groves remain guarded by local foresters.',
    },
    right: {
      label: 'Accept the trade',
      stamp: 'Accept',
      effects: { treasury: 18, harvest: -10, people: -6 },
      resultNote: 'Amber glows across the audience hall tables.',
    },
    weight: 1.3,
  },
  {
    id: 'physician_ward',
    advisor: 'scholar',
    title: 'Fever in the Harbor',
    prompt: 'Ships carried a brief summer fever to the docklands. Closing the piers slows trade; funding a clinic wins enduring trust.',
    left: {
      label: 'Quarantine piers',
      stamp: 'Seal',
      effects: { treasury: -12, harvest: -6, people: 6 },
      resultNote: 'Heavy chains cross the harbor mouth for twenty days.',
    },
    right: {
      label: 'Fund a clinic',
      stamp: 'Heal',
      effects: { treasury: -16, people: 16, harvest: 4 },
      resultNote: 'Herbalists and apprentices ease the docks back to health.',
    },
    weight: 1.4,
  },
  {
    id: 'parade_armor',
    advisor: 'general',
    title: 'Gilded Breastplates',
    prompt: 'Officers ask for burnished brass armor to awe foreign envoys at the autumn parade. The steel underneath stays unchanged.',
    left: {
      label: 'Keep plain iron',
      stamp: 'Practical',
      effects: { treasury: 10, might: 4, people: 4 },
      resultNote: 'Oiled steel marches crisply through the avenue.',
    },
    right: {
      label: 'Gild the vanguard',
      stamp: 'Splendor',
      effects: { treasury: -14, might: 10, people: 6 },
      resultNote: 'Sunlight flashes across golden crests down the avenue.',
    },
    weight: 1.2,
  },
  {
    id: 'royal_marriage',
    advisor: 'envoy',
    title: 'The Salt Alliance',
    prompt: 'A neighboring duchy proposes binding both houses with a grand banquet and salt-route pact.',
    left: {
      label: 'Remain independent',
      stamp: 'Stand',
      effects: { might: 8, treasury: -4, people: 4 },
      resultNote: 'Your banner flies solely under its own crest.',
    },
    right: {
      label: 'Seal the pact',
      stamp: 'Ally',
      effects: { treasury: 14, harvest: 8, might: -6, people: 6 },
      resultNote: 'Salt caravans bring fresh preserving stores inland.',
    },
    minYear: 4,
    weight: 1.3,
  },
  {
    id: 'winter_wood',
    advisor: 'vizier',
    title: 'Early Frost',
    prompt: 'Frost dusted the olive trees a month ahead of schedule. Releasing timber reserves warms cottages but trims royal stores.',
    left: {
      label: 'Guard reserves',
      stamp: 'Hoard',
      effects: { treasury: 10, people: -12, harvest: -6 },
      resultNote: 'Citizens huddle near small braziers through the sleet.',
    },
    right: {
      label: 'Open the yards',
      stamp: 'Warmth',
      effects: { treasury: -10, people: 14, harvest: 6 },
      resultNote: 'Woodsmoke drifts warmly over every rooftop.',
    },
    weight: 1.4,
  },
  {
    id: 'guild_charter',
    advisor: 'merchant',
    title: 'Weavers’ Monopoly',
    prompt: 'Master weavers offer a hefty annual purse if the crown forbids independent looms from selling dyed wool in the square.',
    left: {
      label: 'Keep looms free',
      stamp: 'Fair',
      effects: { people: 14, treasury: -8 },
      resultNote: 'Small workshops hum brightly along the narrow lanes.',
    },
    right: {
      label: 'Grant monopoly',
      stamp: 'Charter',
      effects: { treasury: 18, people: -12 },
      resultNote: 'One seal stamps every bolt of cloth sold inside the walls.',
    },
    weight: 1.4,
  },
  {
    id: 'star_comet',
    advisor: 'scholar',
    title: 'The Pale Comet',
    prompt: 'A bright tail streaks above the minarets. Some call it doom; Idris says it heralds a great harvest year.',
    left: {
      label: 'Order fast days',
      stamp: 'Fast',
      effects: { harvest: 12, people: -10, might: 4 },
      resultNote: 'Shelves fill slowly while streets stay hushed.',
    },
    right: {
      label: 'Host night watch',
      stamp: 'Wonder',
      effects: { people: 14, treasury: -6, harvest: -6 },
      resultNote: 'Families gather on flat roofs to gaze at the silver streak.',
    },
    weight: 1.2,
  },
  {
    id: 'watchtower_bell',
    advisor: 'general',
    title: 'The Great Bronze Bell',
    prompt: 'Founders offer to cast a warning bell loud enough to echo across three valleys. It consumes copper meant for farm tools.',
    left: {
      label: 'Forge plows instead',
      stamp: 'Plows',
      effects: { harvest: 14, might: -8 },
      resultNote: 'Fresh bronze shares slice smoothly through dark loam.',
    },
    right: {
      label: 'Cast the bell',
      stamp: 'Bell',
      effects: { might: 14, harvest: -8, treasury: -6 },
      resultNote: 'One clear note rings out at dusk across the foothills.',
    },
    weight: 1.3,
  },
  {
    id: 'orchard_gift',
    advisor: 'envoy',
    title: 'Pomegranate Saplings',
    prompt: 'Merchants from the south bring crates of sweet saplings. Planting them costs labor today, yet enriches future harvests.',
    left: {
      label: 'Resell the crates',
      stamp: 'Sell',
      effects: { treasury: 14, harvest: -6 },
      resultNote: 'Quick silver enters the chest before nightfall.',
    },
    right: {
      label: 'Plant the terraces',
      stamp: 'Plant',
      effects: { treasury: -8, harvest: 16, people: 6 },
      resultNote: 'Glossy green rows spread along the sunlit hillside.',
    },
    weight: 1.4,
  },
  {
    id: 'judge_dispute',
    advisor: 'vizier',
    title: 'The Millstream Suit',
    prompt: 'A wealthy miller dammed a brook to turn extra stones, leaving downstream orchards parched. Both sides beg your seal.',
    left: {
      label: 'Side with miller',
      stamp: 'Mill',
      effects: { treasury: 12, people: -12, harvest: -4 },
      resultNote: 'Flour taxes climb while orchard growers pack bitter crates.',
    },
    right: {
      label: 'Open the sluice',
      stamp: 'Orchard',
      effects: { people: 12, harvest: 10, treasury: -8 },
      resultNote: 'Water dances back beneath the hanging fruit boughs.',
    },
    weight: 1.5,
  },
  {
    id: 'border_refuge',
    advisor: 'envoy',
    title: 'Caravan of Displaced',
    prompt: 'Families fleeing a distant drought gather before the southern gate asking for shelter until rains return.',
    left: {
      label: 'Close the gate',
      stamp: 'Turn Back',
      effects: { harvest: 8, might: 6, people: -14 },
      resultNote: 'The gate bolts shut under silent ramparts.',
    },
    right: {
      label: 'Grant safe haven',
      stamp: 'Welcome',
      effects: { harvest: -14, people: 14, treasury: -6 },
      resultNote: 'Tents rise beside the western wall with warm soup kettles.',
    },
    weight: 1.4,
  },
  {
    id: 'excess_gold_parade',
    advisor: 'merchant',
    title: 'Overfull Vaults',
    prompt: 'Treasurers complain the cellar chests have run out of floor space. Spending boldly prevents envious whispers.',
    left: {
      label: 'Hoard further',
      stamp: 'Lock',
      effects: { treasury: 12, people: -10, might: -6 },
      resultNote: 'Iron bars double across the vaulted doors.',
    },
    right: {
      label: 'Fund public works',
      stamp: 'Spend',
      effects: { treasury: -20, people: 14, harvest: 8 },
      resultNote: 'Whitewashed fountains and paved lanes brighten the city.',
    },
    weight: 1.1,
  },
  {
    id: 'army_trim',
    advisor: 'vizier',
    title: 'Restless Captains',
    prompt: 'Peace has lingered long enough that garrison captains grow bold inside council chambers. Rotating commands tempers ambition.',
    left: {
      label: 'Leave them posted',
      stamp: 'Keep',
      effects: { might: 14, people: -8 },
      resultNote: 'Old banners hang tighter over the inner courtyard.',
    },
    right: {
      label: 'Rotate commands',
      stamp: 'Rotate',
      effects: { might: -16, people: 10, treasury: 6 },
      resultNote: 'Fresh loyalties steady the balance inside the palace.',
    },
    minYear: 5,
    weight: 1.2,
  },
  {
    id: 'archive_maps',
    advisor: 'scholar',
    title: 'Forgotten Sea Charts',
    prompt: 'Behind loose library stones, apprentices uncover ink maps showing a shorter coastal pass to the spice islands.',
    left: {
      label: 'Keep them secret',
      stamp: 'Guard',
      effects: { might: 8, treasury: 6 },
      resultNote: 'The cedar box stays beneath your private key.',
    },
    right: {
      label: 'Share with pilots',
      stamp: 'Chart',
      effects: { treasury: 16, harvest: 8, might: -8 },
      resultNote: 'Captains shave six days from the southern voyage.',
    },
    weight: 1.3,
  },
];

export const ENDINGS: Record<string, EndingInfo> = {
  treasury_LOW: {
    id: 'treasury_LOW',
    pillar: 'treasury',
    extreme: 'LOW',
    title: 'The Empty Chest',
    epitaph: 'Deposed by unpaid creditors',
    detail: 'With no silver left to honor royal seals or guard wages, the council quietly handed the treasury keys to the merchant guild.',
  },
  treasury_HIGH: {
    id: 'treasury_HIGH',
    pillar: 'treasury',
    extreme: 'HIGH',
    title: 'Weight of Bullion',
    epitaph: 'Seized by mercenary companies',
    detail: 'Your overflowing vaults became the envy of every coast. Hired blades bribed the night watch and carried both chest and crown away.',
  },
  harvest_LOW: {
    id: 'harvest_LOW',
    pillar: 'harvest',
    extreme: 'LOW',
    title: 'The Silent Granary',
    epitaph: 'Toppled by a long winter famine',
    detail: 'When the last flour sacks emptied before thaw, hungry crowds abandoned the city and left the throne hall echoing.',
  },
  harvest_HIGH: {
    id: 'harvest_HIGH',
    pillar: 'harvest',
    extreme: 'HIGH',
    title: 'Spoiled Abundance',
    epitaph: 'Overwhelmed by grain riots and rot',
    detail: 'Unchecked surplus rotted inside bursting cellars, fouling wells and igniting furious protests against waste.',
  },
  people_LOW: {
    id: 'people_LOW',
    pillar: 'people',
    extreme: 'LOW',
    title: 'Storm at the Gate',
    epitaph: 'Overthrown by the commons',
    detail: 'Years of ignored grievances turned into a single chant at dusk. The bronze palace doors opened from the inside.',
  },
  people_HIGH: {
    id: 'people_HIGH',
    pillar: 'people',
    extreme: 'HIGH',
    title: 'Crowned in Fever',
    epitaph: 'Swept aside by zealous devotion',
    detail: 'Unchecked adoration bred factions competing to rule in your name. Within a season, zealots turned your court into a gilded cage.',
  },
  might_LOW: {
    id: 'might_LOW',
    pillar: 'might',
    extreme: 'LOW',
    title: 'Unguarded Walls',
    epitaph: 'Conquered at the eastern pass',
    detail: 'With spears too few to hold the mountain towers, rival standards marched smoothly into the square before noon.',
  },
  might_HIGH: {
    id: 'might_HIGH',
    pillar: 'might',
    extreme: 'HIGH',
    title: 'Iron Regency',
    epitaph: 'Replaced by the generals’ council',
    detail: 'Once the garrison grew stronger than the crown itself, commanders politely invited you to retire to a coastal villa.',
  },
};

export function getEndingForPillars(pillars: Record<PillarKey, number>): EndingInfo | null {
  const keys: PillarKey[] = ['treasury', 'harvest', 'people', 'might'];
  for (const key of keys) {
    if (pillars[key] <= 0) {
      return ENDINGS[`${key}_LOW`];
    }
    if (pillars[key] >= 100) {
      return ENDINGS[`${key}_HIGH`];
    }
  }
  return null;
}

export function drawNextDecree(
  year: number,
  flags: Set<string>,
  recentIds: string[],
  pillars: Record<PillarKey, number>
): DecreeCard {
  const eligible = DECREE_DECK.filter((card) => {
    if (card.minYear && year < card.minYear) return false;
    if (card.requiresFlags && !card.requiresFlags.every((f) => flags.has(f))) {
      return false;
    }
    if (card.forbiddenFlags && card.forbiddenFlags.some((f) => flags.has(f))) {
      return false;
    }
    return true;
  });

  // Avoid immediately repeating recent cards whenever possible
  const fresh = eligible.filter((c) => !recentIds.includes(c.id));
  const pool = fresh.length >= 3 ? fresh : eligible;

  // Weight cards slightly toward rebalancing desperate situations
  const weighted = pool.map((card) => {
    let w = card.weight ?? 1;
    const allEffects = [card.left.effects, card.right.effects];
    const dangerKeys = (Object.keys(pillars) as PillarKey[]).filter(
      (k) => pillars[k] <= 24 || pillars[k] >= 76
    );
    if (dangerKeys.some((dk) => allEffects.some((ef) => (ef[dk] ?? 0) !== 0))) {
      w += 0.5;
    }
    if (card.requiresFlags && card.requiresFlags.length > 0) {
      w += 0.9; // reward branching continuity
    }
    return { card, w };
  });

  const total = weighted.reduce((sum, item) => sum + item.w, 0);
  let roll = Math.random() * total;
  for (const item of weighted) {
    roll -= item.w;
    if (roll <= 0) {
      return item.card;
    }
  }
  return weighted[0].card;
}
