// Garage presentation and purchases. All performance readouts use the race spec.
const Garage = (() => {
  const lights = ['#ff8d97','#66edff','#ffbe54','#baff78'];
  const faces = ['rgba(18,12,28,.9)','#102b40','#52241b','#263835'];
  const offset = (v, axle) => ((v[axle] ?? 3)-3)*5;
  // ride height, front and rear apart, 0 factory to 8 slammed. Older saves had one slider (low, 0 to 5)
  const height = (v, end) => v?.[end === 'front' ? 'lowF' : 'lowR'] ?? Math.round((v?.low||0)*1.6);
  const rows = v => [['lowF','Front height','front'],['lowR','Rear height','rear']].map(([k,n,e]) => `<label class="set" for="v-${k}"><span>${n}<output>${height(v,e) ? '-' + height(v,e)*12 + ' mm' : 'Factory'}</output></span><input type="range" id="v-${k}" data-vis="${k}" data-height="1" min="0" max="8" step="1" value="${height(v,e)}"><small><span>Factory</span><span>Slammed</span></small></label>`).join('');
  // camber in degrees: the top of the wheel leans in, the bottom out. Wheel width in half inches over factory; it grows inward so the face stays where the offset puts it
  const camber = (v, end) => v?.[end === 'front' ? 'camF' : 'camR'] ?? Math.min(6, v?.camber||0), width = (v, end) => v?.[end === 'front' ? 'widF' : 'widR'] ?? 0;
  // track width, each side, in 5 mm steps. 0 is flush with this car's own fenders, whatever its body. Older saves had a wheel offset instead
  const track = (v, end) => ((v?.[end === 'front' ? 'trF' : 'trR'] ?? 8 - ((v?.[end === 'front' ? 'frontET' : 'rearET'] ?? 3) - 3)) - 8)*5;
  // rim size: a bigger rim leaves a thinner tire. 17.5 in is the default, so nothing starts out with a fat sidewall
  const size = (v, end) => v?.[end === 'front' ? 'sizF' : 'sizR'] ?? 3, rimQ = (v, end) => .78 + .02*size(v, end);
  const slider = (k, n, val, out, hi, a, b) => `<label class="set" for="v-${k}"><span>${n}<output>${out(val)}</output></span><input type="range" id="v-${k}" data-vis="${k}" min="0" max="${hi}" step="1" value="${val}"><small><span>${a}</span><span>${b}</span></small></label>`;
  const show = {lowF:x => x ? '-' + x*12 + ' mm' : 'Factory', camF:x => x ? '-' + x + '°' : '0°', widF:x => x ? '+' + x/2 + ' in' : 'Factory'}; show.trF = show.trR = x => { const m = (x - 8)*5; return m ? (m > 0 ? '-' + m + ' mm, out' : '+' + -m + ' mm, in') : 'Flush'; }; show.sizF = show.sizR = x => 16 + x/2 + ' in'; show.lowR = show.lowF; show.camR = show.camF; show.widR = show.widF;
  const stance = v => slider('trF','Front offset',track(v,'front')/5 + 8,show.trF,25,'Tucked in','Poking out') + slider('trR','Rear offset',track(v,'rear')/5 + 8,show.trR,25,'Tucked in','Poking out') + slider('camF','Front camber',camber(v,'front'),show.camF,12,'Upright','Top leans in') + slider('camR','Rear camber',camber(v,'rear'),show.camR,12,'Upright','Top leans in') + slider('sizF','Front rim size',size(v,'front'),show.sizF,6,'Small','Big, thin tire') + slider('sizR','Rear rim size',size(v,'rear'),show.sizR,6,'Small','Big, thin tire') + slider('widF','Front wheel width',width(v,'front'),show.widF,8,'Factory','Wide') + slider('widR','Rear wheel width',width(v,'rear'),show.widR,8,'Factory','Wide');
  function normalize(v){
    for (const key of ['camF','camR']) if (v[key]>12) v[key]=12; for (const key of ['widF','widR']) if (v[key]>8) v[key]=8; for (const key of ['trF','trR']) if (v[key]>25) v[key]=25; for (const key of ['sizF','sizR']) if (v[key]>6) v[key]=6;
    for (const key of ['lowF','lowR']) if (v[key]>8) v[key]=8;
    for (const q of STYLE) if (v[q.id] >= q.opts.length) v[q.id] = 0;
    if (v.turbo >= TURBO.length) v.turbo = 0;
    for (const key of ['low','camber']) if (v[key]>5) v[key]=5;
    for (const key of ['frontET','rearET']) if (v[key]>8) v[key]=8;
  }
  function quote(q, car, level, leaders, discount){
    if (level >= 4) return {max:true};
    const cost = Math.round(q.cost*PART_MULT[level]*(1+car.price/70000)*(1-.12*Math.min(1,discount))/50)*50;
    return {cost, lock:leaders < PART_GATE[level]};
  }
  function install(g, id, discount){
    const part = PARTS.find(q => q.id === id);
    if (!part) return;
    const lv = g.owned[g.car].lv, level = lv[id]||0;
    const offer = quote(part,CAR[g.car],level,leaders(g),discount);
    if (offer.max || offer.lock || g.cp < offer.cost) return;
    g.cp -= offer.cost;
    lv[id] = level+1;
  }
  function gain(id,o,q){
    const level = o.lv[q.id]||0;
    if (level >= 4) return '';
    const a = spec(id,o.lv,o.st,o.vis);
    const b = spec(id,{...o.lv,[q.id]:level+1},o.st,o.vis);
    const read = s => {
      switch(q.id){
        case 'gear': return Math.round(s.shift*1000)+' ms';
        case 'weight': return Math.round(s.m)+' kg';
        case 'susp': case 'tire': return s.mu.toFixed(3)+' μ';
        case 'brake': return s.brk.toFixed(1)+' m/s²';
        case 'aero': return (s.df*2500).toFixed(2)+' g @ 180 km/h';
        case 'nos': return '';
        default: return s.hp+' hp';
      }
    };
    return q.id==='nos' ? '' : `<small class="gain">${read(a)} → ${read(b)}</small>`;
  }
  function telemetry(s){
    return `<div class="telemetry">${[
      ['Shift',Math.round(s.shift*1000)+' ms'],['Launch limit',(s.launch*s.mu*.95).toFixed(2)+' g'],
      ['Response',s.resp.toFixed(2)+' /s'],['Boost lag',s.lag.toFixed(2)+' s'],
      ['1st gear',Math.round(s.gears[0]*3.6)+' km/h'],['Springs',(s.rideFrequency/(2*Math.PI)).toFixed(2)+' Hz'],
      ['Damping',s.damping.toFixed(2)+' × critical'],['Torque F:R',Math.round(s.frontShare*100)+':'+Math.round((1-s.frontShare)*100)]
    ].map(([name,value])=>`<div>${name}<strong>${value}</strong></div>`).join('')}</div>`;
  }
  function fitment(v){
    return '<h3>Wheel offset</h3><p>Relative to factory. Plus tucks the wheels in, minus pokes them out. At 0 the tires sit flush with the body. Visual only.</p>'+
      [['frontET','Front'],['rearET','Rear']].map(([key,label])=>
        `<label class="set">${label} <output>${offset(v,key)} mm</output>
        <input type="range" min="0" max="8" value="${v[key]??3}" data-et="${key}"></label>`).join('');
  }
  return {offset,track,size,rimQ,height,rows,camber,width,stance,show,normalize,quote,install,gain,telemetry,fitment,
    light:v=>lights[v?.light||0], face:v=>faces[v?.face||0]};
})();

