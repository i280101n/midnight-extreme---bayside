// Character art. The pictures live in art/: a full figure and a set of expressions for each driver.
const FACES = (() => {
  const has = (r, m) => r.who && r.who.art ? `art/${r.who.art}_${r.who.art === 'tetsu' && m === 'laugh' ? 'smirk' : m}.webp` : '';
  const helmet = c => `<svg viewBox="0 0 450 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="450" height="230" fill="#0d0916"/><path d="M0 230 190 0h70L70 230Z" fill="${c}" opacity=".16"/><g stroke="#05030a" stroke-width="5" stroke-linejoin="round"><path d="M95 230c6-24 34-36 74-40h112c40 4 68 16 74 40Z" fill="#241a38"/><path d="M225 14c66 0 104 40 104 98 0 48-24 76-54 84H175c-30-8-54-36-54-84 0-58 38-98 104-98Z" fill="${c}"/><path d="M130 92c50-20 140-20 190 0 8 26 0 50-18 60-48 11-106 11-154 0-18-10-26-34-18-60Z" fill="#0b0813"/></g><path d="M146 97c28-9 54-12 80-12l-46 62c-26-3-38-26-34-50Z" fill="#b48cff" opacity=".55"/><path d="M214 17h22v56h-22Z" fill="#fff" opacity=".8"/></svg>`;
  const face = (r, m = 'smirk') => r.who && r.who.art ? `<img src="${has(r, m)}" alt="${r.name}">` : helmet(/^#[0-9a-f]{6}$/i.test(r.color) ? r.color : '#9fb4c8');
  const body = r => r.who && r.who.art ? `<img class="fig" src="art/${r.who.art}_body.webp" alt="${r.name}">` : `<div class="hel">${helmet(r.color)}</div>`;
  return {face, body};
})();
