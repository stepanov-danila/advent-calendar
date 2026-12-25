import test from 'node:test';
import assert from 'node:assert/strict';
import {availableDays,dayDate,dateKey,dayStatus,readProgress} from './calendar.mjs';
test('date boundaries',()=>{assert.equal(availableDays('2027-12-01','2027-11-30'),0);assert.equal(availableDays('2027-12-01','2027-12-01'),1);assert.equal(availableDays('2027-12-01','2027-12-24'),24);assert.equal(availableDays('2027-12-01','2028-01-05'),24);assert.equal(dayDate('2027-12-25',24),'2028-01-17');});
test('Moscow midnight',()=>assert.equal(dateKey(new Date('2027-11-30T21:00:00Z'),'Europe/Moscow'),'2027-12-01'));
test('locked dates always take priority',()=>{assert.equal(dayStatus(9,8,new Set([9])),'locked');assert.equal(dayStatus(8,8,new Set()),'available');assert.equal(dayStatus(8,8,new Set([8])),'opened');});
test('corrupt progress',()=>{assert.deepEqual([...readProgress({getItem:()=>'{x'},'x')],[]);assert.deepEqual([...readProgress({getItem:()=>'[1,2,2,999,0,"3"]'},'x')],[1,2]);});
