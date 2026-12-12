import test from 'node:test';
import assert from 'node:assert/strict';
import {allocate} from './index.mjs';
const data=[
 {id:'1',actor:'A',category:'Build',date:'2026-01-01',task:'x'},
 {id:'2',actor:'A',category:'Review',date:'2026-01-02',task:'x'},
 {id:'3',actor:'B',category:'Build',date:'2026-01-02',task:'x'},
 {id:'4',actor:'B',category:'Review',date:'2026-01-03'},
];
test('task credit conservation',()=>{
 const r=allocate(data);
 assert.equal(r.total,2); assert.deepEqual(r.actors,{A:.5,B:1.5});
 assert.deepEqual(r.categories,{Build:.75,Review:1.25});
 assert.deepEqual(r.shares,{A:.25,B:.75});
});
test('event mode',()=>assert.deepEqual(allocate(data,{mode:'event'}).actors,{A:2,B:2}));
test('inclusive bounds and empty result',()=>{
 assert.equal(allocate(data,{from:'2026-01-02',to:'2026-01-02'}).total,1);
 assert.deepEqual(allocate([]),{total:0,actors:{},categories:{},shares:{}});
});
test('invalid inputs',()=>{
 assert.throws(()=>allocate([data[0],data[0]]),/duplicate/);
 assert.throws(()=>allocate([{...data[0],date:'2026-02-30'}]),/date/);
 assert.throws(()=>allocate(data,{from:'2026-01-03',to:'2026-01-02'}),/bounds/);
});
test('task and event IDs do not collide',()=>{
 assert.equal(allocate([{...data[0],task:'4'},data[3]]).total,2);
});
