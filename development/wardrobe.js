// Driver cosmetics. Only catalogue IDs enter saves, never markup or colours.
const Wardrobe = (() => {
  const items = [
    {id:'sand', slot:'skin', name:'Sand', colour:'#ffcc9b'},
    {id:'amber', slot:'skin', name:'Amber', colour:'#cc8153'},
    {id:'umber', slot:'skin', name:'Umber', colour:'#874937'},
    {id:'ink', slot:'hair', name:'Ink', colour:'#1b1734'},
    {id:'copper', slot:'hair', name:'Copper', colour:'#c34431'},
    {id:'ice', slot:'hair', name:'Ice', colour:'#b7daef'},
    {id:'port', slot:'jacket', name:'Port blue', colour:'#3257b7'},
    // Shop items may carry region:'sf' (see REGIONS) to be sold only at that region's home base.
    {id:'flare', slot:'jacket', name:'Flare', colour:'#da2345', price:300},
    {id:'tide', slot:'jacket', name:'High tide', colour:'#008d87', price:450},
    {id:'champ', slot:'jacket', name:'Champion jacket', colour:'#e99620', award:true},
    {id:'plain', slot:'patch', name:'No patch'},
    {id:'369', slot:'patch', name:'369 crew patch', award:true}
  ];
  const slots = {skin:'Complexion', hair:'Hair', jacket:'Jacket shop', patch:'Insignia'};
  const find = id => items.find(item => item.id === id);
  function restore(raw){
    const owned = items.filter(i => i.price && Array.isArray(raw?.owned) && raw.owned.includes(i.id)).map(i => i.id);
    const state = {owned};
    for (const slot of Object.keys(slots)){
      const selected = find(raw?.[slot]);
      state[slot] = selected?.slot === slot && (!selected.price || owned.includes(selected.id))
        ? selected.id : items.find(i => i.slot === slot).id;
    }
    return state;
  }
  function act(G,id){
    const item = find(id);
    if (!item || (item.award && G.series?.champion !== true)) return false;
    const style = restore(G.style);
    if (item.price && !style.owned.includes(id)){
      if (!Number.isFinite(G.cp) || G.cp < item.price) return false;
      G.cp -= item.price;
      style.owned.push(id);
    }
    style[item.slot] = id;
    G.style = style;
    return true;
  }

  function portrait(s){
    return `<svg role="img" aria-label="Driver wearing ${find(s.jacket).name}, ${find(s.patch).name}"
      style="width:112px;flex:none" viewBox="0 0 120 140">
      <path fill="#382264" d="M0 0H120V140H0Z"/>
      <circle cx="63" cy="62" r="49" fill="#ff536a"/>
      <path fill="#a32362" d="M0 60h120v3H0zm0 10h120v5H0zm0 12h120v8H0z"/>
      <g stroke="#100f25" stroke-width="2.5" stroke-linejoin="round">
        <path fill="${find(s.skin).colour}" d="M44 70v36h32V66z"/>
        <path fill="${find(s.jacket).colour}" d="M3 142l7-30 27-14-5-16 19 8 9 17 10-17 19-7-6 16 27 14 8 29z"/>
        <path fill="#221a4055" d="M19 116l9 26H15zm73 26 9-26 5 26zM37 98l23 9 23-8-23 14z"/>
        <path stroke="#fff7cf" stroke-width="4" d="M10 120l25-12m50 0 25 12M60 110v30"/>
        <path fill="${find(s.skin).colour}" d="M29 36l5 30 15 14 13 5 19-13 8-34-20-16z"/>
        <path fill="#55314b66" stroke="none" d="M31 39l7 27 22 17-14-19-3-17 41-8z"/>
        <path fill="#fff" d="M40 48l14 4-4 5h-7zm25 4 14-5-4 10h-7z"/>
        <path d="M48 51v6m23-6v6M57 70l9-2M38 42l15 5m13 0 16-7"/>
        <path fill="${find(s.hair).colour}" d="M32 59L19 34l11 2-4-16 19 4L54 6l6 11L84 8l-4 11 16 5-5 25-8 9-2-25-23 13 7-15-25 11 2-8z"/>
        <path stroke="none" fill="#ffffff55" d="M37 30l18-7-6 6 26-10-9 8-19 6 4-4z"/>
      </g>
      ${s.patch === '369' ? '<rect x="70" y="117" width="29" height="17" rx="4" fill="#151024" stroke="#ffda63"/><text x="84" y="130" text-anchor="middle" fill="#ffda63" font-size="14" font-weight="900">369</text>' : ''}
    </svg>`;
  }

  function menu(G){
    const style = restore(G.style);
    const champion = G.series?.champion === true;
    if (!champion){
      if (style.jacket === 'champ') style.jacket = 'port';
      style.patch = 'plain';
    }
    function button(item){
      const locked = item.award && !champion;
      const price = style.owned.includes(item.id) ? 0 : item.price;
      const label = locked ? ' · Locked' : price ? ' · Buy '+price+' CP' : '';
      return `<button data-act="wardrobe" data-id="${item.id}" aria-pressed="${style[item.slot] === item.id}"
        ${locked || price > G.cp ? 'disabled' : ''}>${item.name}${label}</button>`;
    }
    return `<section class="sty">
      <div style="align-items:center">${portrait(style)}
        <div style="flex:1"><h3>Driver</h3><p>${find(style.jacket).name} · ${find(style.patch).name}</p></div>
      </div>
      ${Object.entries(slots).map(([slot,title]) =>
        `<h3>${title}</h3><div>${items.filter(i => i.slot === slot).map(button).join('')}</div>`).join('')}
      <p>${champion ? 'Battle of the Bay rewards unlocked.' : 'Win Battle of the Bay to unlock the champion jacket and 369 crew patch.'}</p>
    </section>`;
  }
  return {restore,act,menu};
})();
