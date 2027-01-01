// Run in the browser console after loading the garage and all GLBs.
(async () => {
  const world = window.garage.walk;
  function check(name, path) {
    let y = 0, samples = 0;
    for (let i = 1; i < path.length; i++) {
      const [a,b] = path[i-1], [c,d] = path[i];
      const n = Math.ceil(Math.hypot(c-a,d-b)*8);
      for (let j = 0; j <= n; j++) {
        const x = a+(c-a)*j/n, z = b+(d-b)*j/n;
        const h = world.floorAt(x,z,y);
        if (world.blocked(x,z,h,.64) || Math.abs(h-y) > .22)
          throw Error(name+' obstruction at '+[x,z,h]);
        samples++;
        y = h;
      }
    }
    console.log(name, samples, 'samples clear, ending height', y);
  }
  const circuit = [[5.9,48],[5.9,1],[8.8,1],[8.8,-26.7],[-21,-26.7],
    [-26,-28],[-27,-32],[-27,-38],[-31,-39],[-31,-99],[-40,-99]];
  for (let i=1;i<=60;i++) circuit.push([-47+7*Math.cos(i*Math.PI/60),-99-7*Math.sin(i*Math.PI/60)]);
  circuit.push([-54,-69]);
  for (let i=1;i<=60;i++) circuit.push([-47-7*Math.cos(i*Math.PI/60),-69+7*Math.sin(i*Math.PI/60)]);
  circuit.push([-40,-99]);
  check('Clubhouse and arena', circuit);
  check('Waterfront', [[-1,1],[-50,1],[-50,-45],[26.6,-45],[26.6,57],
    [26.6,83],[2.5,83],[2.5,58],[2.5,56],[2.5,49],[-1,42],[-1,1]]);
  check('Arena approach', [[-50,1],[-50,-53],[-47,-59],[-47,-62]]);
})();
