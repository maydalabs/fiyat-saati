const test = require('node:test');
const assert = require('node:assert/strict');
const {prices,hm,replay,tape,scenarios,grade} = require('./docs/model.js');
test('all eight views have one defensible answer',()=>{
  assert.equal(scenarios.length,4);
  scenarios.forEach((s,i)=>{
    assert.equal(s.a.length,24);
    assert.equal(s.b.length,24);
    for(const full of [true,false]){
      const results=s.answers.map((_,n)=>grade(i,full,n));
      assert.equal(results.filter(x=>x.correct).length,1);
      assert.equal(results.findIndex(x=>x.correct),full?[0,1,2,1][i]:s.answers.length-1);
      assert.ok(results.every(x=>x.why.length>30));
    }
  });
});
test('equal prices never stand in for a timestamp',()=>{
  assert.equal(scenarios[2].a.at(-1),scenarios[2].b.at(-1));
  assert.deepEqual(scenarios[2].times,[null,null]);
  assert.equal(grade(2,true,0).correct,false);
  assert.equal(grade(3,true,1).answer,'Cuma');
  assert.ok(scenarios[3].times.every(t=>t.startsWith('Cuma ')));
});
test('every minute only displays eligible trades',()=>{
  for(let t=30;t<=50;t++){
    const r=replay(t);
    assert.equal(r.cutoff,t-15);
    assert.ok(r.age>=15);
    assert.equal(r.time,Math.max(...tape.map(([v])=>v).filter(v=>v+15<=t)));
    assert.equal(r.price,tape[r.k][1]);
  }
});
test('one minute jump and case one match the same fictional prices',()=>{
  assert.equal(hm(replay(35).time),'12.08');
  assert.equal(hm(replay(36).time),'12.21');
  const s=scenarios[0];
  assert.equal(prices(s.a.at(-1)),'127,40 TL');
  assert.equal(prices(s.b.at(-1)),'128,10 TL');
  assert.deepEqual([s.a.at(-1),...s.b.slice(-8)],tape.map(x=>x[1]));
  assert.equal(replay(30).age,22);
  assert.equal(replay(50).price,12810);
  for(const bad of [29,30.1,51,NaN]) assert.throws(()=>replay(bad),RangeError);
  assert.throws(()=>grade(0,true,4),RangeError);
});
