const assert = require("node:assert/strict");
function parseRanges(value,max){
  const set=[];
  String(value).split(",").forEach(part=>{
    const p=part.trim(); if(!p)return;
    const m=p.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if(!m)throw new Error("Invalid page range: "+p);
    const a=Number(m[1]),b=m[2]?Number(m[2]):a;
    if(a<1||b<a||b>max)throw new Error("Page range "+p+" is outside the PDF.");
    for(let n=a;n<=b;n++)if(!set.includes(n-1))set.push(n-1);
  });
  if(!set.length)throw new Error("Enter at least one valid page number.");
  return set;
}
assert.deepEqual(parseRanges("1, 3-5, 5",6),[0,2,3,4]);
assert.deepEqual(parseRanges("4-4",4),[3]);
assert.throws(()=>parseRanges("0,2",4));
assert.throws(()=>parseRanges("3-2",4));
assert.throws(()=>parseRanges("1,7",6));
assert.throws(()=>parseRanges("one",4));
console.log("PDF tool range tests passed.");
