const fs = require('node:fs');
const assert = require('node:assert/strict');
const art = 'development/art';
const bytes = fs.readdirSync(art,{recursive:true})
  .map(file => fs.statSync(art+'/'+file))
  .reduce((sum,entry) => sum + (entry.isFile()?entry.size:0),0);
assert(bytes <= 1024*1024, 'Review mobile art budget before adding assets');
console.log(bytes,'art bytes');
