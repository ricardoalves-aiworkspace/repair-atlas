import test from 'node:test';
import assert from 'node:assert/strict';
import {checksFor,matchingGuide} from '../src/ui/symptomGuide.js';
import {devices} from '../src/core/directory.js';
import {setLang} from '../src/i18n/index.js';

test('every model has translated, actionable checks and only confirmed answers can lead to matching guides',()=>{
  try{
    for(const lang of ['pt','en','fr']){
      setLang(lang);
      for(const device of devices){
        const checks=checksFor(device);
        assert.ok(checks.length>1,device.name);
        for(const check of checks){
          const options=check.kinds.map(kind=>({kind,label:kind}));
          assert.ok(check.title&&check.check&&check.question&&check.reason&&check.alternative);
          assert.equal(matchingGuide(check,'yes',options),options[0]);
          assert.equal(matchingGuide(check,'yes',[{kind:'board'}]),null);
          for(const answer of ['no','unknown',null])assert.equal(matchingGuide(check,answer,options),null);
        }
      }
    }
  }finally{setLang('pt');}
});
test('rules distinguish lenses, connectors, battery wear, portable displays and fanless devices',()=>{
  const kinds=model=>checksFor(model).flatMap(c=>c.kinds);
  const phone=checksFor({type:'phone',name:'iPhone 15'});
  assert.ok(phone.every(c=>!c.kinds.includes('fan')));
  assert.equal(matchingGuide(phone.find(c=>c.kinds.includes('charging')),'yes',[{kind:'battery'}]),null);
  assert.equal(matchingGuide(phone.find(c=>c.kinds.includes('frontCamera')),'yes',[{kind:'rearCamera'}]),null);
  assert.ok(kinds({type:'handheld',name:'Switch'}).includes('screen'));
  assert.ok(!kinds({type:'console',name:'Xbox Series X'}).includes('screen'));
  assert.ok(!kinds({name:'MacBook Air 13" (M3, 2024)'}).includes('fan'));
});
