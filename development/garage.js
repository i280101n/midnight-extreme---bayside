// Garage presentation and purchases. All performance readouts use the race spec.
const Garage = (() => {
  const lights = ['#ff8d97','#66edff','#ffbe54','#baff78'];
  const faces = ['rgba(18,12,28,.9)','#102b40','#52241b','#263835'];
  const offset = (v, axle) => ((v[axle] ?? 3)-3)*5;
  function normalize(v){
    for (const q of STYLE) if (v[q.id] >= q.opts.length) v[q.id] = 0;
    if (v.turbo >= TURBO.length) v.turbo = 0;
    for (const key of ['low','camber']) if (v[key]>5) v[key]=5;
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
    return '<h3>Wheel offset</h3><p>Relative to factory. Lower offsets move the wheels outward. Visual only.</p>'+
      [['frontET','Front'],['rearET','Rear']].map(([key,label])=>
        `<label class="set">${label} <output>${offset(v,key)} mm</output>
        <input type="range" min="0" max="6" value="${v[key]??3}" data-et="${key}"></label>`).join('');
  }
  return {offset,normalize,quote,install,gain,telemetry,fitment,
    light:v=>lights[v?.light||0], face:v=>faces[v?.face||0]};
})();

