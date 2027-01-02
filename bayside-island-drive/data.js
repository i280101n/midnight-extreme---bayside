// Midnight Extreme: all balance numbers live here.
// V2.1 (Jan 2): cars that have a real model show that model's real name, so the name on screen matches the car. Private test only.
const CARS = [
  {id:'sable', name:'Nissan Sileighty (S13)', note:'The Bayside fastback. A torquey 2.4 with no turbo yet. Build it before you swap it.', price:0, hp:205, kg:1200, cda:.65, mu:1.33, brk:1.06, drive:'FR', launch:.75, paint:'#eceaf0'},
  // Zero-cost demo entries use the normal garage ownership and tuning flow.
  {id:'fox50', name:'Mustang LX 5.0 · Fox Body', note:'American muscle · Civilian notchback. Short wheelbase, rear drive and a 5.0 V8.', price:0, hp:225, kg:1370, cda:.73, mu:1.34, brk:1.08, drive:'FR', launch:.78, paint:'#b81e32'},
  {id:'chevelle72', name:'1972 Chevelle SS', note:'American muscle · Big-block 454 V8, twin exhausts and four round taillights.', price:0, hp:270, kg:1710, cda:.8, mu:1.31, brk:1.04, drive:'FR', launch:.8, paint:'#2157a5'},
  {id:'thistle', name:'Mazda RX-7 FC3S', note:'Orchid runs one. Twin-rotor coupe that lives near redline and grips like it means it.', price:24000, hp:280, kg:1240, cda:.62, mu:1.45, brk:1.16, drive:'FR', launch:.8, paint:'#b8557a'},
  {id:'boulder', name:'Chevrolet Chevelle SS 454', note:'Nim’s kind of car. Old iron. A big V8, a long hood and no patience for corners.', price:44000, hp:410, kg:1720, cda:.76, mu:1.36, brk:1.08, drive:'FR', launch:.88, paint:'#3a2068'},
  {id:'kestrel', name:'Nissan 180SX (S13) Rocket Bunny', note:'Light rear-drive hatch. Slides easy, forgives a lot.', price:2500, hp:205, kg:1190, cda:0.66, mu:1.32, brk:1.05, drive:'FR', launch:0.72, paint:'#2877e7',},
  {id:'tanuki', name:'Honda Civic Type R (EK9)', note:'Boxy little two-door. Under a ton and always sideways.', price:4000, hp:170, kg:940, cda:0.67, mu:1.33, brk:1.05, drive:'FR', launch:0.74, paint:'#efe6d2',},
  {id:'pepper', name:'Pepper Hatch', note:'Front-drive pocket hatch. Pulls itself out of corners.', price:6000, hp:195, kg:1070, cda:0.64, mu:1.36, brk:1.08, drive:'FF', launch:0.7, paint:'#258889',},
  {id:'sparrow', name:'Sparrow S', note:'Tiny soft-top. Low power, pure balance.', price:7000, hp:190, kg:990, cda:0.6, mu:1.4, brk:1.1, drive:'FR', launch:0.76, paint:'#1d8a5a',},
  {id:'marlow', name:'Marlow Spyder', note:'Mid-engine roadster. Modest power, beautiful in the bends.', price:9000, hp:215, kg:1230, cda:0.62, mu:1.47, brk:1.18, drive:'MR', launch:0.84, paint:'#c9ced2',},
  {id:'otter', name:'Otter Wagon', note:'Turbo family wagon with grip at every corner. Nobody sees it coming.', price:12000, hp:265, kg:1470, cda:0.74, mu:1.38, brk:1.1, drive:'AWD', launch:0.96, paint:'#2a3a5c',},
  {id:'lantern', name:'BMW M3 (E46) Pandem', note:'Turbo street coupe. The drift school favorite.', price:13500, hp:255, kg:1260, cda:0.65, mu:1.4, brk:1.12, drive:'FR', launch:0.8, paint:'#d8d3ee',},
  {id:'dorado', name:'Nissan Skyline GT-R (R32)', note:'Turbo straight six with all-wheel grip. Launches hard.', price:15000, hp:280, kg:1420, cda:0.72, mu:1.38, brk:1.12, drive:'AWD', launch:0.95, paint:'#3f4a68',},
  {id:'magpie', name:'Magpie Type 4', note:'Front-drive scalpel. Screams to redline.', price:18000, hp:245, kg:1100, cda:0.6, mu:1.45, brk:1.16, drive:'FF', launch:0.74, paint:'#f4f4f0',},
  {id:'granite', name:'Nissan Skyline GT-R (R34)', note:'Gravel-bred sedan with a big scoop and bigger torque.', price:22000, hp:305, kg:1400, cda:0.73, mu:1.43, brk:1.16, drive:'AWD', launch:1.0, paint:'#1f3fb0',},
  {id:'koi', name:'Mazda RX-7 FD3S', note:'Curvy featherweight with a sky-high redline.', price:27000, hp:300, kg:1240, cda:0.57, mu:1.47, brk:1.18, drive:'FR', launch:0.78, paint:'#f59a18',},
  {id:'mako', name:'Mako R', note:'Low, balanced and happiest near redline.', price:30000, hp:310, kg:1240, cda:0.6, mu:1.46, brk:1.15, drive:'MR', launch:0.8, paint:'#c8102e',},
  {id:'regent', name:'Regent 45', note:'Big slammed luxury sedan. V8, no apologies.', price:34000, hp:345, kg:1700, cda:0.7, mu:1.42, brk:1.16, drive:'FR', launch:0.86, paint:'#101216',},
  {id:'heron', name:'Heron Six', note:'Long hood, short tail, six cylinders. Classic grand tourer shape.', price:40000, hp:345, kg:1420, cda:0.64, mu:1.47, brk:1.18, drive:'FR', launch:0.82, paint:'#8b1e2d',},
  {id:'bison', name:'Bison 4WS', note:'Heavy, clever and planted. Four driven wheels, four that steer.', price:46000, hp:370, kg:1620, cda:0.68, mu:1.5, brk:1.2, drive:'AWD', launch:0.98, paint:'#7d8a99',},
  {id:'ronin', name:'Ronin GT', note:'Big twin-turbo six with all-wheel pull. Serious in a straight line.', price:60000, hp:400, kg:1530, cda:0.68, mu:1.5, brk:1.22, drive:'AWD', launch:1.0, paint:'#3b6ea8',},
  {id:'comet', name:'Comet RS', note:'Single big turbo. Nothing, nothing, then everything.', price:72000, hp:445, kg:1500, cda:0.63, mu:1.52, brk:1.24, drive:'FR', launch:0.8, paint:'#6a35c9',},
  {id:'osprey', name:'Osprey NA', note:'Mid-engine, all aluminium, no turbo. The driver does the work.', price:85000, hp:430, kg:1260, cda:0.58, mu:1.58, brk:1.3, drive:'MR', launch:0.86, paint:'#d9b310',},
  {id:'kaiju', name:'Kaiju X', note:'Modern monster. Heavy, computerised and absurdly fast.', price:105000, hp:520, kg:1680, cda:0.66, mu:1.6, brk:1.32, drive:'AWD', launch:1.05, paint:'#5c636b',},
  {id:'tempest', name:'Tempest V', note:'Mid-engine wedge. The loop is barely long enough.', price:150000, hp:560, kg:1390, cda:0.62, mu:1.62, brk:1.35, drive:'MR', launch:0.88, paint:'#f2b705',},
  {id:'button', name:'Button 64', note:'Kei coupe with a tiny turbo behind the seats. Laughably small, hard to catch in a bend.', price:3000, hp:125, kg:730, cda:.54, mu:1.4, brk:1.12, drive:'MR', launch:.84, paint:'#e85a9b',},
  {id:'adler', name:'BMW M3 (E36)', note:'Imported German two-door. Square shoulders, straight six, perfect manners.', price:16000, hp:250, kg:1270, cda:.68, mu:1.43, brk:1.18, drive:'FR', launch:.78, paint:'#651c30',},
  {id:'strasse', name:'Strasse Six', note:'Imported autobahn sedan. Heavy, calm and very quick above 200.', price:38000, hp:350, kg:1650, cda:.65, mu:1.46, brk:1.22, drive:'FR', launch:.84, paint:'#20304a',},
  {id:'falke', name:'Falke RR', note:'Imported coupe with the engine hung out back. Huge traction. Lift mid-corner and it bites.', price:52000, hp:380, kg:1340, cda:.6, mu:1.53, brk:1.3, drive:'RR', launch:1.02, paint:'#f2b705',}
].sort((a,b) => a.price - b.price);
const CAR = Object.fromEntries(CARS.map(c => [c.id, c]));

const PARTS = [
  {id:'engine', name:'Engine',       fx:'Power',              cost:1800},
  {id:'intake', name:'Intake and exhaust', fx:'Power near redline', cost:900},
  {id:'gear',   name:'Transmission', fx:'Faster shifts',      cost:1000},
  {id:'tire',   name:'Tires',        fx:'Grip everywhere',    cost:1200},
  {id:'susp',   name:'Suspension',   fx:'Cornering, steering', cost:1000},
  {id:'brake',  name:'Brakes',       fx:'Shorter stops',      cost:800},
  {id:'weight', name:'Weight cut',   fx:'Lighter body',       cost:1400},
  {id:'aero',   name:'Aero kit',     fx:'High-speed grip',    cost:1300},
  {id:'nos', name:'Nitrous', fx:'A bottle and a button. Bigger shots need a stronger engine', cost:2200}
];
const PART_MULT = [1, 2.4, 5.5, 11];      // price steps for levels 1 to 4
const PART_GATE = [0, 0, 1, 3];           // team leaders beaten before a level is sold

const SETUP = [
  {id:'lock', name:'Differential lock', lo:'Open · quicker turn-in', hi:'Locked · stronger launch'},
  {id:'final', name:'Final gear',   lo:'Acceleration', hi:'Top speed'},
  {id:'boost', name:'Boost pressure', lo:'Low, safe', hi:'High, laggy, can knock'},
  {id:'down',  name:'Downforce',    lo:'Less drag',    hi:'More grip'},
  {id:'steer', name:'Steering',     lo:'Calm',         hi:'Sharp'},
  {id:'stiff', name:'Spring rate',  lo:'Steady over bumps', hi:'More cornering'},
  {id:'bias',  name:'Brake balance', lo:'Stable',      hi:'Turns in while braking'},
  {id:'damping', name:'Damper response', lo:'Softer damping', hi:'Firmer damping'},
  {id:'frontTorque', name:'AWD torque split', lo:'Rear biased', hi:'Front biased', drive:'AWD'},
  ...Array.from({length:6}, (_,i) => ({id:'gear'+(i+1), name:['1st','2nd','3rd','4th','5th','6th'][i]+' gear', lo:'Shorter · acceleration', hi:'Longer · speed'}))
];

const PAINTS = ['#d8dde2','#101216','#7d8a99','#c8102e','#ff5a1f','#f2b705','#1d8a5a','#1f4fc4','#5b2a86','#e85a9b','#f4f4f0','#7be0c0','#37b6e8','#7a1020','#c9a46a'];

// Teams: four members each, then a leader who only comes out once the four are beaten.
const PLATFORM = {FR:'Front engine, rear drive', FF:'Front engine, front drive', MR:'Mid engine, rear drive', RR:'Rear engine, rear drive', AWD:'All-wheel drive'};
const TEAMS = [
  {name:'Lotus Crew',      region:'Bayside', color:'#c77bff', cars:['tanuki','adler','koi','lantern'], tier:0, cp:1500,
   members:['Hannah','Kay','Sora','Akari'], leader:['Mika','kestrel']},
  {name:'Southgate Slide', region:'Silicon Techville', color:'#ff7a3c', cars:['lantern','marlow','button','magpie'], tier:1, cp:2600,
   members:['Sideways','Chalkdust','Kickback','Mister Opposite'], leader:['Rin','dorado']},
  {name:'Tunnel Ghosts',   region:'East Bay', color:'#7be0c3', cars:['koi','granite','mako','heron'], tier:2, cp:4400,
   members:['Echo Nine','Tile Runner','No Reflection','Cold Exhaust'], leader:['Nim','boulder']},
  {name:'Harbor Kings',    region:'Marin', color:'#f4cf4d', cars:['comet','bison','regent','ronin'], tier:2, cp:6400,
   members:['Anchor','Night Ferry','Rust Crown','Pier Pressure'], leader:['Junior','granite']},
  {name:'Red Typhoon',     region:'River City', color:'#ff5468', cars:['adler','falke','strasse','comet'], tier:3, cp:8800,
   members:['Plum Rain','Jade Clutch','Static','Ninety Bends'], leader:['Redline','falke']},
  {name:'Neon Orchard',    region:'Neon Valley', color:'#ff4fb0', cars:['osprey','bison','kaiju','ronin'], tier:3, cp:11500,
   members:['Mango Knife','Soi Eleven','Heat Index','Gold Leaf'], leader:['Night Auditor','osprey']},
  {name:'Mirage Club',     region:'Dubai Sands', color:'#ffb347', cars:['regent','tempest','strasse','falke'], tier:3, cp:14500,
   members:['Dry Heat','Glass Tower','Long Shadow','Dune Runner'], leader:['The Falconer','kaiju']},
  {name:'Shuto Royals',    region:'Shuto', color:'#ff2f45', cars:['ronin','comet','kaiju','osprey'], tier:4, cp:18000,
   members:['First Toll','Second Toll','Third Toll','Last Toll'], leader:['The Toll Master','tempest']}
];
const WANDERERS = [
  {name:'Sunday Driver', car:'otter', color:'#e9e4d4', tier:1, skill:.93, cp:6000,  req:'Win 5 battles',              ok:g=>g.wins>=5},
  {name:'Tetsu', car:'sable', color:'#e8e7ee', tier:2, skill:.95, cp:12000, req:'Beat 1 region leader', ok:g=>leaders(g)>=1},
  {name:'Orchid',     car:'thistle',color:'#5b2a86', tier:4, skill:.97, cp:15000, req:'Beat 2 region leaders', ok:g=>leaders(g)>=2},
  {name:'Last Exit',     car:'tempest',color:'#0b0c10', tier:4, skill:1,   cp:60000, req:'Beat all eight region leaders',  ok:g=>leaders(g)>=TEAMS.length, boss:true}
];
const RIVALS = [];
TEAMS.forEach((t, ti) => {
  t.members.forEach((n, i) => RIVALS.push({id:`t${ti}m${i}`, name:n, team:ti, car:t.cars[i], color:t.color, tier:t.tier, skill:Math.min(1,.8+ti*.035+i*.01), cp:t.cp+i*200}));
  RIVALS.push({id:`t${ti}L`, name:t.leader[0], team:ti, leader:true, car:t.leader[1], color:t.color, tier:Math.min(4,t.tier+1), skill:Math.min(1,.9+ti*.025), cp:t.cp*3});
});
WANDERERS.forEach((w, i) => RIVALS.push({id:'w'+i, team:-1, wander:true, ...w}));
// Personalities change how a rival drives and what they say.
const MOODS = {
  cool:    {label:'Cool head', pow:1,    turn:1,    lines:['You drive clean. I drive cleaner.','No rush. The road decides.'], ahead:'Still with me? Good.', behind:'I can wait.', win:'Nothing personal.', lose:'Fair. That was a proper run.'},
  hot:     {label:'Hothead',   pow:1.03, turn:1.03, lines:['Finally, somebody to embarrass!','Move or get moved!'], ahead:'Eat my smoke!', behind:'Oh no you do not!', win:'Ha! Go home!', lose:'That does not count! It does not count!'},
  blocker: {label:'Blocker',   pow:.99,  turn:1,    lines:['Try to find a way past.','This lane is mine. So is that one.'], ahead:'Looking for a gap? There is none.', behind:'Lucky. Do it again.', win:'You never saw the front of my car.', lose:'You found the gap. Respect.'},
  runner:  {label:'Straight-line fan', pow:1.06, turn:.93, lines:['Wait till the bridge. Then watch.','Corners are for people without horsepower.'], ahead:'Hear that? Sixth gear.', behind:'Give me one straight. Just one.', win:'Physics. Look it up.', lose:'Too many corners on this road.'},
  carver:  {label:'Corner artist', pow:.98, turn:1.07, lines:['I hope you like bends.','Brakes are optional tonight.'], ahead:'You lifted. I did not.', behind:'I will see you at the next bend.', win:'It is all in the hands.', lose:'You carved that better than me.'}
};
const MOOD_KEYS = ['cool','hot','carver','runner','blocker'];
// The drivers behind the names. Those with a perk will join your crew once you beat them.
const WHO = {
  t0m0:{n:'Hannah', art:'hannah', role:'Drift, wildcard', perk:'heat', paint:'#efe6d2', tune:1, bio:'Lives sideways. Her tires never see a second week.', line:'You saving those rear tires for somebody?'},
  t0m1:{n:'Kay', art:'kay', role:'Close friend', perk:'sp', paint:'#651c30', tune:.84, bio:'Knew your car before you did.', line:'I remember that hatch. The door used to match.'},
  t0m2:{n:'Sora', art:'sora', role:'Crew manager', perk:'parts', paint:'#f59a18', tune:.7, bio:'Books the runs, holds the money, remembers every bet.', line:'One run. If I win, you’re buying breakfast.'},
  t0m3:{n:'Akari', art:'akari', role:'Media, events', perk:'cp', paint:'#d8d3ee', tune:.82, bio:'Shoots every meet on film. Outruns most of her subjects.', line:'Got a shot of you at the bridge. Want to see how close it was?'},
  t0L:{n:'Mika', art:'mika', role:'Tuner, mechanic', paint:'#2877e7', tune:1.05, bio:'Orchid’s sister. Built half the cars parked here and can hear which ones she did not.', line:'I can hear your idle from here. It’s lying to you.'},
  t1L:{n:'Rin', art:'rin', role:'Tech, data', paint:'#3f4a68', tune:.92, bio:'Orchid’s sister. Has your lap on a spreadsheet before you finish it.', line:'I ran the numbers. You are not in them.'},
  t2L:{n:'Nim', art:'nim', role:'Three Kings, builder', paint:'#3a2068', tune:1.15, bio:'One of the Three Kings. Builds slow, drives heavy, forgets nothing.', line:'Tetsu send you? Figures. Line up.'},
  t3L:{n:'Junior', art:'junior', role:'Three Kings, rival', paint:'#1f3fb0', tune:1.2, bio:'The youngest of the Three Kings, and the loudest about it.', line:'My brothers used to call this road theirs. Used to.'},
  w1:{n:'Tetsu', art:'tetsu', role:'Three Kings, main driver', paint:'#e8e7ee', tune:1.1, bio:'Drove for the Three Kings before they split. Still drives like someone is watching.', line:'You’ve been driving well. Show me.'},
  w2:{n:'Orchid', art:'orchid', role:'Crew leader', paint:'#b8557a', tune:1.15, bio:'Tetsu’s right hand and the reason Bayside has a crew at all.', line:'Took you long enough. Try to keep my lights in sight.'}
};
// The opening: Bayside, told in panels.
const STORY = [
  {art:'tetsu_drive', n:'Tetsu', t:'Bayside, a little after two. We won. The money’s in the trunk, and somebody called it in.'},
  {art:'orchid_drive', n:'Orchid', t:'Two behind us, one on the ramp. They want the car with the money, Tetsu.'},
  {art:'tetsu_angry', n:'Tetsu', t:'I can shake them.'},
  {art:'orchid_smirk', n:'Orchid', t:'I’ve got them. Get our money home.'},
  {art:'tetsu_calm', n:'Tetsu', t:'She took the exit. Every red and blue light in the city went with her.'},
  {art:'orchid_laugh', n:'Orchid', t:'Told you. So this is the new driver? Give them the white fastback. Let’s see what they do with it.'}
];
const PERKS = {cp:'+15% CP from every win', parts:'Parts cost 12% less', sp:'You lose SP 12% slower', heat:'Tires heat 25% slower', wet:'8% more grip in the rain', draft:'Stronger slipstream'};
RIVALS.forEach(r => { const w = r.who = WHO[r.id]; if (w){ r.name = w.n; r.color = w.paint; r.tune = w.tune; } });
// Weather changes the road and the tires. grip multiplies tire grip, heat is how fast tires warm up, air is where they settle.
const WEATHER = {
  clear:{name:'Clear and dry', grip:1,    heat:1,    air:.3,  cloud:.35, wet:0},
  hot:  {name:'Hot and dry', grip:1.03, heat:1.6, air:.42, cloud:.12, wet:0},
  cloud:{name:'Heavy cloud', grip:.98,  heat:.9,   air:.24, cloud:.85, wet:.15},
  rain: {name:'Rain, wet road', grip:.8, heat:.45, air:.1,  cloud:1,   wet:1}
};
// Cold tires are vague, warm tires bite, cooked tires go greasy.
const tireGrip = t => t < .38 ? .93 + .07*t/.38 : t < .78 ? 1 : Math.max(.8, 1 - (t-.78)*.5);
RIVALS.forEach((r,i) => r.mood = r.name==='Pier Pressure'||r.name==='Old Tide' ? 'blocker' : r.name==='Last Exit' ? 'cool' : r.name==='Sunday Driver' ? 'cool' : MOOD_KEYS[(i*3+(r.team<0?1:0))%5]);
function leaders(g){ return TEAMS.filter((t,i)=>g.beat[`t${i}L`]).length; }
// For now only the main characters race you: a rival without their own art stays home. Saves keep any wins over the others.
// Demo settings, for testing only: the whole cast is out from the start, they pay far more, and parts can be maxed for free.
const DEMO = {on:true, pay:10, rematch:.5};
const main = r => !!(r.who && r.who.art);
function available(g, r){
  if (!main(r)) return false;
  if (DEMO.on) return true;
  if (r.wander) return r.ok(g);
  const crew = RIVALS.filter(q => q.team === r.team && !q.leader && main(q)), open = r.team === 0 || !!g.beat[`t${r.team-1}L`] || leaders(g) >= r.team;
  if (r.leader) return open && crew.every(q => g.beat[q.id]);
  return open || (r.team === 1 && g.wins >= 3);
}

// Look and feel: every choice here changes the body you see and the way the car drives.
const STYLE = [
  {id:'kit',  name:'Body kit', opts:[['Widebody','Swollen fenders, low lip, ducktail. Standard on every car here'],['Narrow','Original width. Less drag, less grip'],['Street','Narrow with lip and skirts'],['Circuit','Splitter, canards, diffuser. Big downforce']]},
  {id:'wing', name:'Rear wing', opts:[['Factory','Stock'],['Shaved','Clean tail. Less drag, light rear end'],['Ducktail','Small lift cut'],['Low wing','Calms the rear'],['GT wing','Plants the rear, costs top speed']]},
  {id:'hood', name:'Hood', opts:[['Factory','Stock'],['Vented','Vents behind the lights'],['Scoop','Big single scoop'],['Carbon','Black carbon, a few kilos lighter']]},
  {id:'rim',  name:'Front wheels', opts:[['Factory','Stock'],['Five spoke','Classic'],['Eight spoke','Rally look'],['Mesh','Fine lattice'],['Six spoke','Thick and simple'],['Turbine','Angled blades'],['Disc','Flat aero covers'], ...(typeof RIMS !== 'undefined' ? RIMS.map(r => [r.name, 'Real wheel']) : [])]},
  {id:'dish', name:'Dish', opts:[['Flat','Spokes at the edge'],['Dished','Some lip'],['Deep dish','Huge polished lip']]},
  {id:'tire', name:'Tire and wheel size', opts:[['Standard','Balanced'],['Stretched','Thin tire on a wide wheel. Sharp, less grip'],['Wide','More grip, more drag'],['Big wheel','Low sidewall. Sharp and skittish'],['Fat tire, small wheel','Soft sidewall. Launches hard, slow to turn in']]}
];
{ const f = STYLE.find(q => q.id === 'rim'); STYLE.splice(STYLE.indexOf(f) + 1, 0, {id:'rimR', name:'Rear wheels', opts:[['Same as front','Matching set'], ...f.opts]}); }
STYLE.unshift({id:'body', name:'Body', opts:[['Own body','The car as it came'],['Rocket Bunny S13','Wide S13 with pop-ups. Keeps this car’s engine, parts, tune and paint']]});
STYLE.splice(6, 0, {id:'liv', name:'Paint scheme', opts:LIVERY}, {id:'glow', name:'Underglow', opts:[['Off','Clean and quiet'],['Cyan','Cold'],['Magenta','Loud'],['Green','Old school'],['Amber','Sodium light'],['White','Showroom']]});
STYLE.push(
  {id:'face', name:'Interior · gauge face', opts:[['Factory','Midnight violet'],['Marine','Deep blue'],['Copper','Burnished red'],['Forest','Dark green']]},
  {id:'light', name:'Interior · instrument lights', opts:[['Rose','Factory illumination'],['Ice','Cool blue'],['Amber','Warm amber'],['Lime','Electric green']]}
);
const GLOWS = [null,[.1,.9,1],[1,.12,.75],[.2,1,.25],[1,.5,.08],[.8,.85,1]];
const RIMC = ['#9aa0aa','#e8e8e2','#b8862f','#15171c','#c8102e','#2f7dff','#8a5a2b','#ff6a1f','#f2d21f','#2fbf6a','#8d4be0','#ff5fa8'];
const TIRES = [{w:.11,r:.32,q:.72},{w:.125,r:.31,q:.8,t:.07},{w:.15,r:.325,q:.74},{w:.115,r:.33,q:.86},{w:.155,r:.345,q:.52}];

// Nitrous: level bought sets the biggest jet you can run. Bigger shot, shorter bottle.
const NOS = [{hp:0,t:0,n:'None'},{hp:50,t:9,n:'50 shot, dry'},{hp:100,t:7.5,n:'100 shot, wet'},{hp:150,t:6,n:'150 shot, wet'},{hp:250,t:4.5,n:'250 shot, direct port'}];
const TURBO = [['Factory','Balanced',1,.45],['Quick twins','Almost no lag, less top end',.97,.18],['Mid single','Some lag, more power',1.05,.75],['Big single','Nothing, nothing, then everything',1.12,1.35]];
// boost pressure in PSI from the slider and the engine build, and how much the engine can hold before it knocks
const psiOf = (lv, st) => 9 + 3*(lv.engine||0) + 1.6*(st.boost||0), safePsi = lv => 13 + 4*(lv.engine||0) + (lv.intake||0);
// Turns a car, its part levels and its setup sheet into the numbers the physics uses.
// Bigger upgrade steps, kept after the owner drove the maxed car and liked it (2 January 2027).
const UPGRADES_BIG = true;
// jump: how big each upgrade feels. 1 for your car. Rivals get half the extra, so a built car pulls away but the fast ones still bite.
function spec(id, lv = {}, st = {}, vis = {}, jump = 1){
  const J = (a, b) => UPGRADES_BIG ? a + (b - a)*jump : a;
  const setting = (key, fallback, lo, hi) => Number.isFinite(st[key]) ? Math.max(lo, Math.min(hi, st[key])) : fallback;
  const V = k => vis[k] || 0, pick = (k, a) => a[V(k)] || 0;
  // one number for how low it sits, and the rake: nose lower than the tail turns in quicker, tail lower calms it
  const LF = vis.lowF ?? (vis.low||0)*1.6, LR = vis.lowR ?? (vis.low||0)*1.6, LOW = (LF + LR)/3.2, RAKE = Math.max(-1, Math.min(1, (LF - LR)/8));
  const old = Math.min(6, vis.camber||0), CAMB = ((vis.camF ?? old) + (vis.camR ?? old))/2*.75, WIDE = ((vis.widF||0) + (vis.widR||0))/16 + Math.min(16, (vis.trF ?? 8) + (vis.trR ?? 8) - 16)/48;
  const c = CAR[id], L = k => lv[k] || 0, S = k => (st[k] || 0) / 5;
  const hp = c.hp * (1 + J([0,.12,.26,.44,.68][L('engine')], [0,.24,.54,.94,1.45][L('engine')]) + J([0,.03,.06,.1,.15][L('intake')], [0,.06,.12,.2,.3][L('intake')])) * (1 + .1*S('boost')) * TURBO[V('turbo')][2];
  const P = hp * 745.7 * .86, m = c.kg * (1 - J(.045,.055)*L('weight')) - (V('hood') === 3 ? 12 : 0);
  const cda = c.cda * (1 + .012*L('aero') + .09*S('down') + pick('kit',[0,-.04,-.03,.02]) + pick('wing',[0,-.025,0,.02,.06]) + pick('tire',[0,-.01,.025,0,.02]) - .008*LOW);
  const vmax = Math.cbrt(2*P/(1.2*cda)) * .97;
  const top = vmax * (1 + .11*S('final'));
  return {hp:Math.round(hp), P, m, cda, vmax, top,
    frontShare: c.drive === 'FF' ? 1 : c.drive === 'AWD' ? (40 + 4*setting('frontTorque',0,-5,5))/100 : 0,
    damping: (75 + 6*setting('damping',0,-5,5))/100,
    layout: c.drive, psi: psiOf(lv, st), safe: safePsi(lv), lag: TURBO[V('turbo')][3]*(1 + .3*S('boost')), shot: Math.min(lv.nos||0, vis.jet === undefined ? 4 : V('jet')), wing: pick('wing',[0,-.03,.008,.02,.045]), heat: 1 + pick('tire',[0,.12,-.12,.06,-.05]), camber: CAMB, soft: pick('tire',[0,-.1,0,-.25,.45]),
    mu: c.mu * (1 + pick('kit',[0,-.025,-.02,.005]) + pick('tire',[0,-.04,.035,.01,.012]) + .003*LOW + J(.05,.06)*L('tire') + J(.03,.045)*L('susp') + .035*S('stiff') + .05*WIDE),
    bump: .5 + .5*S('stiff') + .1*LOW + pick('tire',[0,.15,0,.3,-.35]),
    df: .00010 * (1 + J(.45,.9)*L('aero') + .5*S('down') + pick('kit',[0,-.05,.05,.3])),
    brk: c.brk * 9.8 * (1.05 + J(.1,.14)*L('brake') + .03*L('tire') - .05*S('bias')), bias: S('bias'),
    launch: c.launch * (1 + .08*S('lock') + J(.05,.08)*L('tire') + pick('tire',[0,-.04,.02,0,.09]) - .02*CAMB), shift: .34 - .06*L('gear'),
    rideFrequency: 10 + 2*S('stiff') + .35*L('susp'), // radians per second
    resp: (5.2 - .35*S('lock') + J(.6,1.15)*L('susp') + 1.8*S('steer'))*(1 + pick('tire',[0,.14,0,.12,-.2]) + .02*LOW + .12*RAKE), low: .5 - .12*S('boost'),
    gears: [.2,.33,.48,.65,.83,1.03].map((k,i) => k*top*(1 + setting('gear'+(i+1),0,-5,5)/100))};
}

// Shared by the simulation and garage previews. Ratios are redline speed multipliers.
const BaysideDynamics = Object.freeze({
  clearance(distance, relativeSpeed, halfLengths, horizon) {
    const buffer = halfLengths + 4;
    return Math.abs(distance)>buffer &&
      Math.sign(distance)*(distance + relativeSpeed*horizon)>buffer;
  },
  spiritRate(gap, closing, elapsed) {
    // A recovering chaser earns relief, never free SP. No drain while overlapping.
    if (elapsed<=1.2 || gap<=7) return 0;
    const ramp = Math.min(1,(elapsed-1.2)/6);
    const pressure = Math.min(34,(gap-7)*.092);
    const recovery = 1 - .45*Math.max(0,Math.min(1,closing/10));
    return pressure*ramp*recovery;
  },
  gear(speed, current, spec, throttle, braking) {
    const limits = spec.gears;
    if (current > 0 && speed < limits[current-1]*(braking ? .88 : throttle ? .8 : .58))
      return current - 1;
    if (!braking && throttle && current < limits.length-1 && speed > limits[current]*.965)
      return current + 1;
    return current;
  },
  pressure(psi, spec, revs, throttle, shifting, dt) {
    const load = Math.max(0, Math.min(1, (revs-.25)/.4));
    const target = shifting || revs >= 1.02 ? 0 : spec.psi*load*throttle;
    const tau = target > psi ? spec.lag : shifting ? .52 : .135;
    return psi + (target-psi)*(-Math.expm1(-dt/tau));
  },
  // Drive slip consumes lateral grip progressively, then recovers on lift.
  spin(previous, demand, capacity, dt) {
    const excess = Math.max(0, demand/capacity - .88);
    const target = excess/(.45 + excess);
    return previous + (target-previous)*(-Math.expm1(-dt/(target>previous ? .105 : .19)));
  },
  lateral(angle, softness, spin) {
    return Math.sin(1.42*Math.atan((13-3*softness)*angle))*(1-.38*spin);
  }
});


// Bayside regions. Each region has its own feel, its own home base (loaded from
// an exit on the loop), its own food, views, boss and exclusive gear. Shop items,
// gachapon pools and unlocks carry a region id; empty lists are filled in later.
// Names here are original. Real place names describe the setting only.
const REGIONS = [
  {id:'sf', name:'San Francisco', feel:'Waterfront piers, tight streets and hills, city lights by the Bay Bridge.',
   hub:{route:'hub-sf', name:'Bayside Pier Park', theme:'Pier-side mini park with go-karts, arcade lights and the crew home base.', exit:12,
     food:['Pier Crab Boil','Mission Taqueria'], shops:['Bayside Merch Pier','Pier Park Gachapon','Corner Store']},
   views:['Bay Bridge from the pier park','Embarcadero piers at night'], circuit:'sf', boss:null,
   exclusive:{gear:[], gacha:[], unlocks:[]}},
  {id:'daly', name:'Daly City · South City', feel:'Residential turns, Top of the Hill, garage meets.',
   hub:{route:'hub-daly', name:'Westlake Night Market', theme:'Night market and garage meet on the ridge.', exit:22,
     food:['Lola’s Ihaw-Ihaw Street Grill','Westlake Turon Cart','Kanto Fusion Tacos'], shops:['Westlake Garage Parts','Night Market Gachapon']},
   views:['Top of the Hill lookout over the city'], circuit:'sf', boss:null,
   exclusive:{gear:[], gacha:[], unlocks:[]}},
  {id:'techville', name:'Silicon Techville', feel:'Wealthy tech district, airport, exotic-car culture.',
   hub:{route:'hub-sfo', name:'Runway Row', theme:'Big upscale meet by the runway, parked airliner, aviation kart track.', exit:31, exotics:true,
     food:['Terminal Coffee Lab'], shops:['Digital Tuning Studio','Runway Row Gachapon','Killer Whales Team Store']},
   views:['Techville hill lookout','SFO waterfront with the Killer Whales Ice Dome'], arena:'Killer Whales Ice Dome (hockey)', boss:'t1L', // Rin
   exclusive:{gear:[], gacha:[], unlocks:[]}},
  {id:'eastbay', name:'East Bay', feel:'Warehouses, port cranes, drag racing and the Oakland Hills.',
   hub:{route:'hub-eastbay', name:'Shipyard Diner and Strip', theme:'Old school diner beside a drag strip at the shipyard.', exit:48,
     food:['Shipyard Diner'], shops:['Strip Speed Shop','Shipyard Gachapon']},
   views:['Port cranes from the drag strip','Oakland Hills run'], boss:'t2L', // Nim, muscle car
   exclusive:{gear:[], gacha:[], unlocks:[]}},
  {id:'delta', name:'Richmond · Vallejo', feel:'Industry, the Delta waterfront and the theme park.',
   hub:{route:'hub-delta', name:'Delta Docks', theme:'Waterfront docks with bayou-style food and the Carquinez Thrill Park lights.', exit:63,
     food:['Delta Catfish Shack','Crawdad Boil Dock'], shops:['Dockside Garage','Delta Gachapon']},
   views:['Carquinez Thrill Park wheels across the water'], boss:'t0L', // Mika, the mechanic sister
   exclusive:{gear:[], gacha:[], unlocks:[]}},
  {id:'marin', name:'Marin', feel:'A mini Japan of drift culture: mountain passes, hairpins, touge nights.',
   hub:{route:'hub-marin', name:'Mini-Japan Touge', theme:'Japanese drift-culture town: lantern street, touge kart run, drift karts.', exit:71,
     food:['Ridge Ramen Stand','Touge Tea House'], shops:['Ridge Drift Works','Mini-Japan Gachapon','Ridgeline Arena Store']},
   views:['Gate Overlook above the Golden Gate Bridge'], circuit:'marin', arena:'Ridgeline Arena (basketball)', boss:'t3L', // Junior, all-wheel drive
   exclusive:{gear:[], gacha:[], unlocks:[]}},
  {id:'yb', name:'Yerba Buena Island', feel:'The Bay Bridge crossing, precision driving, every bridge in view.',
   hub:{route:'hub-yb', name:'Rooftop Garage', theme:'Your own base: king of the bay. The high-rise is your apartment; drive in, the garage lift takes the car to the roof, where a coaster-style drift-kart track and a view of every bridge wait.', exit:null,
     food:['Rooftop Noodle Bar'], shops:['Island Gachapon']},
   views:['Rooftop view of all the bridges'], circuit:'yb', boss:null,
   exclusive:{gear:[], gacha:[], unlocks:[]}}
];
// Roads drawn on the world map beyond the loop. Closed for now; each is a future expansion.
const FUTURE_ROADS = [
  {id:'pch', from:'daly', name:'Pacific Coast Highway', to:'Coast run south'},
  {id:'north', from:'marin', name:'North road', to:'A dedicated speedway up north'},
  {id:'i5', from:'eastbay', name:'I-5 south past the Caldecott', to:'A standalone LA city'}
];
