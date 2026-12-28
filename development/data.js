// Midnight Extreme: all balance numbers live here.
const CARS = [
  {id:'kestrel', name:'Kestrel 18', note:'Light rear-drive hatch. Slides easy, forgives a lot.', price:0, hp:205, kg:1190, cda:0.66, mu:1.32, brk:1.05, drive:'FR', launch:0.72, paint:'#d8dde2',},
  {id:'tanuki', name:'Tanuki 16', note:'Boxy little two-door. Under a ton and always sideways.', price:4000, hp:170, kg:940, cda:0.67, mu:1.33, brk:1.05, drive:'FR', launch:0.74, paint:'#2f9c95',},
  {id:'pepper', name:'Pepper Hatch', note:'Front-drive pocket hatch. Pulls itself out of corners.', price:6000, hp:195, kg:1070, cda:0.64, mu:1.36, brk:1.08, drive:'FF', launch:0.7, paint:'#f2b705',},
  {id:'sparrow', name:'Sparrow S', note:'Tiny soft-top. Low power, pure balance.', price:7000, hp:190, kg:990, cda:0.6, mu:1.4, brk:1.1, drive:'FR', launch:0.76, paint:'#1d8a5a',},
  {id:'marlow', name:'Marlow Spyder', note:'Mid-engine roadster. Modest power, beautiful in the bends.', price:9000, hp:215, kg:1230, cda:0.62, mu:1.47, brk:1.18, drive:'MR', launch:0.84, paint:'#c9ced2',},
  {id:'otter', name:'Otter Wagon', note:'Turbo family wagon with grip at every corner. Nobody sees it coming.', price:12000, hp:265, kg:1470, cda:0.74, mu:1.38, brk:1.1, drive:'AWD', launch:0.96, paint:'#2a3a5c',},
  {id:'lantern', name:'Lantern 20', note:'Turbo street coupe. The drift school favorite.', price:13500, hp:255, kg:1260, cda:0.65, mu:1.4, brk:1.12, drive:'FR', launch:0.8, paint:'#5b2a86',},
  {id:'dorado', name:'Dorado RS', note:'Four-door turbo with all-wheel grip. Launches hard.', price:15000, hp:280, kg:1420, cda:0.72, mu:1.38, brk:1.12, drive:'AWD', launch:0.95, paint:'#c8102e',},
  {id:'magpie', name:'Magpie Type 4', note:'Front-drive scalpel. Screams to redline.', price:18000, hp:245, kg:1100, cda:0.6, mu:1.45, brk:1.16, drive:'FF', launch:0.74, paint:'#f4f4f0',},
  {id:'granite', name:'Granite 4', note:'Gravel-bred sedan with a big scoop and bigger torque.', price:22000, hp:305, kg:1400, cda:0.73, mu:1.43, brk:1.16, drive:'AWD', launch:1.0, paint:'#1f4fc4',},
  {id:'koi', name:'Koi 13', note:'Curvy featherweight with a sky-high redline.', price:27000, hp:300, kg:1240, cda:0.57, mu:1.47, brk:1.18, drive:'FR', launch:0.78, paint:'#ff5a1f',},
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
  {id:'adler', name:'Adler 30', note:'Imported German two-door. Square shoulders, straight six, perfect manners.', price:16000, hp:250, kg:1270, cda:.68, mu:1.43, brk:1.18, drive:'FR', launch:.78, paint:'#e8e4d8',},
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
  {id:'final', name:'Final gear',   lo:'Acceleration', hi:'Top speed'},
  {id:'boost', name:'Boost pressure', lo:'Low, safe', hi:'High, laggy, can knock'},
  {id:'down',  name:'Downforce',    lo:'Less drag',    hi:'More grip'},
  {id:'steer', name:'Steering',     lo:'Calm',         hi:'Sharp'},
  {id:'stiff', name:'Spring rate',  lo:'Steady over bumps', hi:'More cornering'},
  {id:'bias',  name:'Brake balance', lo:'Stable',      hi:'Turns in while braking'}
];

const PAINTS = ['#d8dde2','#101216','#7d8a99','#c8102e','#ff5a1f','#f2b705','#1d8a5a','#1f4fc4','#5b2a86','#e85a9b'];

// Teams: four members each, then a leader who only comes out once the four are beaten.
const PLATFORM = {FR:'Front engine, rear drive', FF:'Front engine, front drive', MR:'Mid engine, rear drive', RR:'Rear engine, rear drive', AWD:'All-wheel drive'};
const TEAMS = [
  {name:'Fog Line',       region:'Yokohama', color:'#9fb4c8', cars:['tanuki','kestrel','pepper','sparrow'], tier:0, cp:1500,
   members:['Paper Lantern','Low Beam Leo','Second Gear Sid','Wet Socks'], leader:['Greyout','otter']},
  {name:'Southgate Slide', region:'Osaka', color:'#ff7a3c', cars:['lantern','marlow','button','magpie'], tier:1, cp:2600,
   members:['Sideways Sol','Chalkdust','Kickback','Mister Opposite'], leader:['Long Smoke','koi']},
  {name:'Tunnel Ghosts',  region:'Seoul', color:'#7be0c3', cars:['koi','granite','mako','heron'], tier:2, cp:4400,
   members:['Echo Nine','Tile Runner','No Reflection','Cold Exhaust'], leader:['Lady Halogen','osprey']},
  {name:'Harbor Kings',   region:'Hong Kong', color:'#f4cf4d', cars:['comet','bison','regent','ronin'], tier:3, cp:7200,
   members:['Anchor','Night Ferry','Rust Crown','Pier Pressure'], leader:['Old Tide','kaiju']},
  {name:'Red Typhoon',    region:'Taipei', color:'#ff5468', cars:['adler','falke','strasse','comet'], tier:3, cp:9800,
   members:['Plum Rain','Jade Clutch','Static','Ninety Bends'], leader:['Madame Redline','falke']},
  {name:'Neon Orchid',    region:'Bangkok', color:'#d08bff', cars:['osprey','bison','kaiju','ronin'], tier:4, cp:13500,
   members:['Mango Knife','Soi Eleven','Heat Index','Gold Leaf'], leader:['Orchid','tempest']}
];
const WANDERERS = [
  {name:'Sunday Driver', car:'otter', color:'#e9e4d4', tier:1, skill:.93, cp:6000,  req:'Win 5 battles',              ok:g=>g.wins>=5},
  {name:'Empty Wallet',  car:'regent', color:'#2b2f36', tier:2, skill:.95, cp:12000, req:'Carry 25,000 CP or more',     ok:g=>g.cp>=25000},
  {name:'Twin Moth',     car:'kestrel',color:'#5b2a86', tier:4, skill:.97, cp:15000, req:'Drive the Kestrel 18 after 2 leaders', ok:g=>g.car==='kestrel'&&leaders(g)>=2},
  {name:'Last Exit',     car:'tempest',color:'#0b0c10', tier:4, skill:1,   cp:60000, req:'Beat all six region leaders',  ok:g=>leaders(g)>=TEAMS.length, boss:true}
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
  t0m0:{n:'Mio Arakawa', age:26, bio:'Paper artist by day. Folds her toll receipts into cranes.', perk:'cp', look:{s:'bob',h:'#2b2a44',h2:'#15142a',h3:'#3d3b66',e:'#8a5a2e',e2:'#e0a050',k:'#ffe3d0',k2:'#eeb29a',l:'#e8566c',o:'jacket',j:'#f4f6fb',j2:'#e5202e',bg:'#59b7e8',a:'clip'}},
  t0m2:{n:'Sid Kuroda', age:31, bio:'Never found third gear. Never needed it.', perk:'draft'},
  t1m0:{n:'Sol Nishida', age:27, bio:'Drift instructor. Her tires are a business expense.', perk:'heat', look:{s:'pony',h:'#ff8a3c',h2:'#b8461a',h3:'#ffb25e',e:'#2f9e6a',e2:'#8be8a8',k:'#ffdcc2',k2:'#eaa585',l:'#ec5a56',o:'halter',j:'#23262f',j2:'#ff6a1f',bg:'#ffd257',a:'headset'}},
  t1m1:{n:'Rin Tachibana', age:29, bio:'Teaches math. Marks your line in red pen.', perk:'parts', look:{s:'long',h:'#4a2a2e',h2:'#26141a',h3:'#7a4242',e:'#a5522e',e2:'#f0a860',k:'#ffe6d6',k2:'#efb8a2',l:'#d4405e',o:'suit',j:'#8f1f3c',j2:'#f8efe2',bg:'#f6a5b8',a:'mole',sly:1}},
  t2m0:{n:'Han Seo-yeon', age:28, bio:'Sound engineer. Can name your exhaust from two exits away.', perk:'wet', look:{s:'short',h:'#eef3ff',h2:'#93a3cc',h3:'#c4d4f6',brow:'#7e8db4',e:'#2f86e0',e2:'#9fe0ff',k:'#ffe8dc',k2:'#efbca8',l:'#e2627e',o:'suit',j:'#141a26',j2:'#3fe0c0',bg:'#3cc9b4',a:'headset'}},
  t2L:{n:'Yoon Ha-rin', age:32, bio:'Lights stadium concerts for a living. Drives like the encore.', look:{s:'wavy',h:'#c22a4e',h2:'#6e1230',h3:'#ee5a6e',e:'#c4862a',e2:'#ffdf7a',k:'#ffe4d4',k2:'#eeb39d',l:'#c81e42',o:'halter',j:'#f7f8fc',j2:'#1a1c26',bg:'#22485e',a:'hoops',sly:1}},
  t3m1:{n:'Cass Leung', age:30, bio:'Ferry pilot. Slow boats, fast nights.', perk:'sp', look:{s:'long',h:'#1e2440',h2:'#0c1024',h3:'#3a4a86',e:'#5a4030',e2:'#d0a070',k:'#fcd3b0',k2:'#dc9c76',l:'#d8464c',o:'jacket',j:'#1f4a94',j2:'#ffd21f',bg:'#ffcf3f',a:'shades',sly:1}},
  t4m0:{n:'Lin Yu-tong', age:27, bio:'Forecasts weather on television. Prays for rain on weekends.', perk:'wet', look:{s:'twin',h:'#6a4aa8',h2:'#34205e',h3:'#a07ae0',e:'#8a4ae0',e2:'#e0b0ff',k:'#ffe8da',k2:'#efbaa4',l:'#ee6490',o:'jacket',j:'#ff5468',j2:'#fff4ec',bg:'#8fd0ff',a:'choker'}},
  t4L:{n:'Vivian Zhao', age:35, bio:'Owns three tuning shops and the building you park in.', look:{s:'wavy',h:'#221a2c',h2:'#0c0812',h3:'#4c3658',e:'#b8302e',e2:'#ff9a70',k:'#fddcc4',k2:'#e4a98a',l:'#d01030',o:'halter',j:'#b0122c',j2:'#14121c',bg:'#e8452c',a:'hoops',sly:1}},
  t5m0:{n:'Ploy Srisai', age:26, bio:'Chef. Tests brake fade the way she tests knives.', perk:'heat', look:{s:'pony',h:'#3a241e',h2:'#1c0f0c',h3:'#6a4230',e:'#7a4420',e2:'#e8a860',k:'#e8b488',k2:'#c48658',l:'#d84e52',o:'suit',j:'#ffc21f',j2:'#1c2030',bg:'#a45ae0',a:'hoops'}},
  t5L:{n:'Orchid', age:33, bio:'Nobody in Bangkok will say her real name out loud. Undefeated since the bridge opened.', look:{s:'long',h:'#a884f8',h2:'#5a3cb0',h3:'#d8b4ff',brow:'#5a3cb0',e:'#c040d0',e2:'#ffb0f8',k:'#f0c09a',k2:'#cf9068',l:'#b8286e',o:'halter',j:'#171226',j2:'#c77bff',bg:'#3a1a6e',a:'choker',sly:1}},
  w2:{n:'Emi and Aki Mori', age:25, bio:'Twins sharing one car. You never know which one you raced.', perk:'draft', look:{s:'twin',h:'#ff9ac2',h2:'#c0507e',h3:'#ffc8de',brow:'#b04a76',e:'#e0406e',e2:'#ffb8cc',k:'#ffeae0',k2:'#f2c0ae',l:'#ee5a86',o:'jacket',j:'#5a34a8',j2:'#ffe0ee',bg:'#ffe066',a:'ribbon'}}
};
const PERKS = {cp:'+15% CP from every win', parts:'Parts cost 12% less', sp:'You lose SP 12% slower', heat:'Tires heat 25% slower', wet:'8% more grip in the rain', draft:'Stronger slipstream'};
RIVALS.forEach(r => { r.who = WHO[r.id]; });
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
function available(g, r){
  if (r.wander) return r.ok(g);
  if (r.leader) return [0,1,2,3].every(i => g.beat[`t${r.team}m${i}`]);
  return r.team === 0 || !!g.beat[`t${r.team-1}L`] || leaders(g) >= r.team || (r.team === 1 && g.wins >= 3);
}

// Look and feel: every choice here changes the body you see and the way the car drives.
const STYLE = [
  {id:'kit',  name:'Body kit', opts:[['Widebody','Swollen fenders, low lip, ducktail. Standard on every car here'],['Narrow','Original width. Less drag, less grip'],['Street','Narrow with lip and skirts'],['Circuit','Splitter, canards, diffuser. Big downforce']]},
  {id:'wing', name:'Rear wing', opts:[['Factory','Stock'],['Shaved','Clean tail. Less drag, light rear end'],['Ducktail','Small lift cut'],['Low wing','Calms the rear'],['GT wing','Plants the rear, costs top speed']]},
  {id:'hood', name:'Hood', opts:[['Factory','Stock'],['Vented','Vents behind the lights'],['Scoop','Big single scoop'],['Carbon','Black carbon, a few kilos lighter']]},
  {id:'rim',  name:'Wheel design', opts:[['Factory','Stock'],['Five spoke','Classic'],['Eight spoke','Rally look'],['Mesh','Fine lattice'],['Six spoke','Thick and simple'],['Turbine','Angled blades'],['Disc','Flat aero covers']]},
  {id:'dish', name:'Dish', opts:[['Flat','Spokes at the edge'],['Dished','Some lip'],['Deep dish','Huge polished lip']]},
  {id:'tire', name:'Tire and wheel size', opts:[['Standard','Balanced'],['Stretched','Thin tire on a wide wheel. Sharp, less grip'],['Wide','More grip, more drag'],['Big wheel','Low sidewall. Sharp and skittish'],['Fat tire, small wheel','Soft sidewall. Launches hard, slow to turn in']]}
];
STYLE.splice(3, 0, {id:'liv', name:'Paint scheme', opts:LIVERY}, {id:'glow', name:'Underglow', opts:[['Off','Clean and quiet'],['Cyan','Cold'],['Magenta','Loud'],['Green','Old school'],['Amber','Sodium light'],['White','Showroom']]});
const GLOWS = [null,[.1,.9,1],[1,.12,.75],[.2,1,.25],[1,.5,.08],[.8,.85,1]];
const RIMC = ['#9aa0aa','#e8e8e2','#b8862f','#15171c','#c8102e','#2f7dff'];
const TIRES = [{w:.11,r:.32,q:.72},{w:.125,r:.31,q:.8,t:.07},{w:.15,r:.325,q:.74},{w:.115,r:.33,q:.86},{w:.155,r:.345,q:.52}];

// Nitrous: level bought sets the biggest jet you can run. Bigger shot, shorter bottle.
const NOS = [{hp:0,t:0,n:'None'},{hp:50,t:9,n:'50 shot, dry'},{hp:100,t:7.5,n:'100 shot, wet'},{hp:150,t:6,n:'150 shot, wet'},{hp:250,t:4.5,n:'250 shot, direct port'}];
const TURBO = [['Factory','Balanced',1,.45],['Quick twins','Almost no lag, less top end',.97,.18],['Mid single','Some lag, more power',1.05,.75],['Big single','Nothing, nothing, then everything',1.12,1.35]];
// boost pressure in PSI from the slider and the engine build, and how much the engine can hold before it knocks
const psiOf = (lv, st) => 9 + 3*(lv.engine||0) + 1.6*(st.boost||0), safePsi = lv => 13 + 4*(lv.engine||0) + (lv.intake||0);
// Turns a car, its part levels and its setup sheet into the numbers the physics uses.
function spec(id, lv = {}, st = {}, vis = {}){
  const V = k => vis[k] || 0, pick = (k, a) => a[V(k)] || 0;
  const c = CAR[id], L = k => lv[k] || 0, S = k => (st[k] || 0) / 5;
  const hp = c.hp * (1 + [0,.12,.26,.44,.68][L('engine')] + [0,.03,.06,.1,.15][L('intake')]) * (1 + .1*S('boost')) * TURBO[V('turbo')][2];
  const P = hp * 745.7 * .86, m = c.kg * (1 - .045*L('weight')) - (V('hood') === 3 ? 12 : 0);
  const cda = c.cda * (1 + .012*L('aero') + .09*S('down') + pick('kit',[0,-.04,-.03,.02]) + pick('wing',[0,-.025,0,.02,.06]) + pick('tire',[0,-.01,.025,0,.02]) - .008*V('low'));
  const vmax = Math.cbrt(2*P/(1.2*cda)) * .97;
  const top = vmax * (1 + .11*S('final'));
  return {hp:Math.round(hp), P, m, cda, vmax, top,
    layout: c.drive, psi: psiOf(lv, st), safe: safePsi(lv), lag: TURBO[V('turbo')][3]*(1 + .3*S('boost')), shot: Math.min(lv.nos||0, vis.jet === undefined ? 4 : V('jet')), wing: pick('wing',[0,-.03,.008,.02,.045]), heat: 1 + pick('tire',[0,.12,-.12,.06,-.05]), camber: V('camber'), soft: pick('tire',[0,-.1,0,-.25,.45]),
    mu: c.mu * (1 + pick('kit',[0,-.025,-.02,.005]) + pick('tire',[0,-.04,.035,.01,.012]) + .003*V('low') + .05*L('tire') + .03*L('susp') + .035*S('stiff')),
    bump: .5 + .5*S('stiff') + .1*V('low') + pick('tire',[0,.15,0,.3,-.35]),
    df: .00010 * (1 + .45*L('aero') + .5*S('down') + pick('kit',[0,-.05,.05,.3])),
    brk: c.brk * 9.8 * (1.05 + .1*L('brake') + .03*L('tire') - .05*S('bias')), bias: S('bias'),
    launch: c.launch * (1 + .05*L('tire') + pick('tire',[0,-.04,.02,0,.09]) - .02*V('camber')), shift: .34 - .06*L('gear'),
    resp: (5.2 + .6*L('susp') + 1.8*S('steer'))*(1 + pick('tire',[0,.14,0,.12,-.2]) + .02*V('low')), low: .5 - .12*S('boost'),
    gears: [.2,.33,.48,.65,.83,1.03].map(k => k*top)};
}

