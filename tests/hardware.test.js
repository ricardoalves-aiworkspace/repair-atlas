import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialHardware,operate,validHardware} from '../src/core/hardware.js';

test('power, charging and display actions share one virtual state',()=>{
  const boot=operate(initialHardware(),'power');
  assert.ok(validHardware(boot)&&boot.on);
  assert.equal(operate(boot,'display').screen,1);
  assert.equal(operate(boot,'power').on,false);
  assert.equal(operate(boot,'plug',true).on,true);
  const unplugged=operate(boot,'plug');
  assert.equal(operate(unplugged,'power').on,false);
  assert.equal(operate(operate(unplugged,'plug'),'power').on,true);
  assert.ok(!validHardware({...boot,action:'invalid'}));
});
test('printer controls simulate a partial page, cancel and retry, with guard conditions',()=>{
  let s=initialHardware();
  const press=a=>s=operate(s,a);
  assert.equal(press('color').job,0);
  press('power');press('fault');
  assert.equal(press('color').job,5);
  assert.equal(press('cancel').job,0);
  press('fault');press('lid');
  assert.equal(press('mono').job,0);
  press('lid');press('paper');
  assert.equal(press('mono').job,0);
  press('paper');
  assert.equal(press('mono').job,1);
  assert.equal(press('color').job,2);
  assert.equal(press('nozzle').job,4);
  assert.equal(press('power').job,0);
});
