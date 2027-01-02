// Ordered events. Limits and cumulative controlled drift are in simulation seconds.
// The driving layer validates gate order before submitting a completed lap.
const Championship = (() => {
  const events = [
    // Regional cups, then Battle of the Bay: grip, precision, drift, then the full loop.
    // Limits are about 10 to 25 percent above the assisted bot's measured lap.
    {id:'sf-pier', title:'San Francisco · Embarcadero Cup', limit:82, drift:0, cp:600, rep:100},
    {id:'daly', title:'Daly City · Top of the Hill Cup', limit:54, drift:0, cp:750, rep:125},
    {id:'marin', title:'Marin · Mountain Pass Drift Cup', limit:135, drift:3, cp:900, rep:150},
    {id:'sf', title:'Battle of the Bay · City Grand Loop', limit:168, drift:0, cp:1000, rep:175},
    {id:'yb', title:'Battle of the Bay · Yerba Buena Two Spans', limit:158, drift:0, cp:1200, rep:200},
    {id:'marin-summit', title:'Battle of the Bay · Summit drift attack', limit:56, drift:4, cp:1400, rep:250},
    {id:'bay', title:'Battle of the Bay · Freeway showdown', limit:360, drift:0, cp:3690, rep:500}
  ].map(event => Object.freeze(event));
  const qualifying = 3;
  function restore(raw) {
    const stage = Number.isInteger(raw?.stage) && raw.stage >= 0 && raw.stage <= events.length
      ? raw.stage : 0;
    // Championship rewards derive from completed events, never from imported flags.
    const rep = events.slice(0,stage).reduce((sum,e) => sum + e.rep,0);
    return {stage, rep, champion:stage === events.length};
  }
  const target = state => events[state.stage] || null;
  const canStart = (state,id) => !!target(state) && target(state).id === id;
  function goal(event) {
    return 'Finish within '+event.limit+' s'+(event.drift?' · Drift at least '+event.drift+' s':'');
  }
  function menu(state) {
    const e = target(state);
    if (!e) return `<section class="sty"><h3>Battle of the Bay · Champion</h3>
      <p>${state.rep} REP · Championship jacket and 369 crew patch unlocked</p></section>`;
    const regional = state.stage < qualifying;
    const series = regional ? 'Regional cups' : 'Battle of the Bay';
    const index = state.stage + 1 - (regional ? 0 : qualifying);
    const total = regional ? qualifying : events.length - qualifying;
    return `<section class="sty"><h3>${series} · ${index}/${total} · ${state.rep} REP</h3>
      <p>${goal(e)} · +${e.cp} CP · +${e.rep} REP</p>
      <div><button style="min-height:44px" data-act="event" data-id="${e.id}">${e.title}</button></div>
      <p>${regional ? 'Win all three cups to enter Battle of the Bay.' : 'Win the freeway showdown for the championship jacket and 369 crew patch.'}</p></section>`;
  }
  function finish(state,lap) {
    if (!canStart(state,lap?.id) || !Number.isFinite(lap.time) || lap.time <= 0)
      return {cp:0,message:'No eligible result'};
    const e = target(state);
    const drift = lap.drift ?? 0;
    if (lap.time > e.limit || !Number.isFinite(drift) || drift < e.drift || drift > lap.time)
      return {cp:0,message:'Retry · '+goal(e)};
    Object.assign(state,restore({stage:state.stage+1}));
    const unlock = state.champion ? ' · Champion! Jacket and 369 crew patch unlocked'
      : state.stage === qualifying ? ' · Battle of the Bay unlocked' : '';
    return {cp:e.cp,message:'+'+e.cp+' CP · +'+e.rep+' REP'+unlock};
  }
  return Object.freeze({restore,menu,finish,canStart,target});
})();
