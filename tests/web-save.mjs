import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import createVibeCore from '../dist/core.js';

// Execute the application and its actual WASM core with a small DOM/storage host.
// Browser lifecycle, rendered recovery and downloads are checked separately.
const source=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8')
  .replace("import createVibeCore from './core.js';",'');
const key='vibe-beasts-save-v1', corrupt='VIBE_BEASTS 2\nunreadable recovery fixture';
async function session(entries=[[key,corrupt]]){
  const nodes=new Map(), events=new Map(), storage=new Map(entries);
  const node=selector=>{
    if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',textContent:'',open:false,
      after(child){this.next=child;},showModal(){this.open=true;},close(){this.open=false;},contains(){return false;},focus(){},scrollIntoView(){}});
    return nodes.get(selector);
  };
  const on=(name,callback)=>events.set(name,callback);
  const document={hidden:false,querySelector:selector=>selector==='.device-actions'&&!node('#content').innerHTML.includes('class="device-actions"')?null:node(selector),querySelectorAll:()=>[],addEventListener:on};
  await runInNewContext(`(async()=>{${source}\n})()`,{
    createVibeCore,document,window:{addEventListener:on,matchMedia:()=>({matches:true,addEventListener(){}})},navigator:{},setInterval(){},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    console:{error(error){throw error;}}
  });
  return {nodes,node,events,storage,document};
}

const start=await session();
assert.match(start.node('#dialog-body').innerHTML,/Your save needs attention/);
start.node('#dialog').close();
assert.equal(start.node('#save-status').textContent,'Save needs attention','The warning remains visible after dismissal');
start.document.hidden=true;
start.events.get('visibilitychange')();
start.events.get('pagehide')();
assert.equal(start.storage.get(key),corrupt,'Lifecycle saves must preserve unreadable progress');
start.document.hidden=false;
start.events.get('visibilitychange')();
await start.events.get('click')({target:{closest:()=>({dataset:{action:'0',arg:'1'}})}});
assert.equal(start.node('.device-actions').next,start.node('#notice'),'Narrow screens keep the live status beside care controls');
assert.notEqual(start.storage.get(key),corrupt,'Choosing a new partner replaces the unreadable save');
assert.equal(start.node('#save-status').textContent,'Saved on this device');
const fresh=await createVibeCore();
assert.equal(fresh.cwrap('vb_load','number',['string'])(start.storage.get(key)),1);
assert.equal(fresh._vb_get(0),4);
assert.equal(fresh._vb_get(15),1);
await start.events.get('change')({target:{id:'partner-select',value:'2'}});
start.events.get('pagehide')();
assert.equal(fresh.cwrap('vb_load','number',['string'])(start.storage.get(key)),1);
assert.equal(fresh._vb_get(0),7,'The partner dropdown keeps saving after explicit recovery');

const unreadableFile=await session();
await unreadableFile.events.get('change')({target:{id:'save-file',files:[{size:100,text:async()=>{throw new Error('File read failed');}}]}});
assert.match(unreadableFile.node('#dialog-body').innerHTML,/Could not read that file/);
assert.equal(unreadableFile.storage.get(key),corrupt,'A failed file read must preserve the stored save');

const missing=await session([]);
assert.doesNotMatch(missing.node('#dialog-body').innerHTML,/Your save needs attention/);
assert.ok(missing.storage.get(key),'Missing saves allow normal initial saving');
assert.equal(missing.node('#save-status').textContent,'Saved on this device');

const backup=start.storage.get(key);
const legacyKey='pocket'+'-partner-save-v1';
for(const entries of [
  [[key,'']],
  [[key,''],[legacyKey,backup]],
  [[legacyKey,'']]
]){
  const empty=await session(entries);
  assert.match(empty.node('#dialog-body').innerHTML,/Your save needs attention/);
  assert.equal(empty.node('#save-status').textContent,'Save needs attention');
  empty.document.hidden=true;
  empty.events.get('visibilitychange')();
  empty.events.get('pagehide')();
  assert.deepEqual(empty.storage,new Map(entries),'Empty saves must survive startup and lifecycle events');
}

const restore=await session();
const input={id:'save-file',value:'backup.save',files:[{size:backup.length,text:async()=>backup}]};
await restore.events.get('change')({target:input});
assert.equal(input.value,'','Allow selecting the same save again before confirmation');
restore.node('#confirm-import').onclick();
restore.events.get('pagehide')();
assert.notEqual(restore.storage.get(key),corrupt,'A valid confirmed import restores normal saving');
assert.equal(fresh.cwrap('vb_load','number',['string'])(restore.storage.get(key)),1);
assert.equal(fresh._vb_get(0),7);
assert.equal(restore.node('#save-status').textContent,'Saved on this device');
console.log('PASS: unreadable saves survive lifecycle events; explicit new game and valid import resume saving');


// Exercise the Field Guide's input handler and rendered results against the actual core.
await start.events.get('click')({target:{closest:()=>({dataset:{tab:'collection'}})}});
const guideResults=value=>{
  start.events.get('input')({target:{id:'dex-search',value,selectionStart:value.length}});
  return [...start.node('#content').innerHTML.matchAll(/<small>No\. (\d+)<\/small>/g)].map(match=>match[1]);
};
assert.deepEqual(guideResults('025'),['025'],'A displayed, zero-padded Pokédex number finds that exact entry');
assert.deepEqual(guideResults('25'),['025'],'Numeric queries do not match another number by substring');
assert.deepEqual(guideResults(' pIkAcHu '),['025'],'Names remain case-insensitive and ignore surrounding whitespace');
assert.deepEqual(guideResults('999'),[],'Numbers outside the guide do not match');
assert.equal(guideResults('').length,151,'Clearing search restores all entries');
console.log('PASS: Field Guide accepts padded and unpadded exact numbers and still searches by name');

// Optional challenge uses ordinary actions and real battle results, not fake progress.
const guideCore=await createVibeCore();
guideCore._vb_action(0,0); guideCore._vb_action(5,0);
for(let tick=1000;tick<=1030;tick++)guideCore._vb_tick(tick);
assert.equal(guideCore._vb_get(30),30);
const guided=await session([[key,guideCore.cwrap('vb_save','string',[])()]]);
const click=async target=>guided.events.get('click')({target:{closest:()=>({dataset:{},...target})}});
await click({id:'challenge-start'});
assert.match(guided.node('#intro-challenge').innerHTML,/Choose Train/);
await click({dataset:{action:'1',arg:'3'}});
assert.match(guided.node('#intro-challenge').innerHTML,/Training: complete/);
await click({dataset:{tab:'battle'}});
assert.match(guided.node('#content').innerHTML, />0 WINS<\/span>/);
await click({dataset:{action:'2',arg:'0'}});
assert.match(guided.node('#intro-challenge').innerHTML,/Use Tackle and Guard/);
for(let turn=0;turn<200&&!guided.node('#intro-challenge').innerHTML.includes('Challenge complete!');turn++)await click({dataset:{action:'3',arg:'0'}});
assert.match(guided.node('#intro-challenge').innerHTML,/Challenge complete/);
const guidedSave=guided.storage.get(key);
const resultCore=await createVibeCore();
assert.equal(resultCore.cwrap('vb_load','number',['string'])(guidedSave),1);
assert.equal(resultCore._vb_get(2),1,'First trained Clover Meadow victory');
assert.match(guided.node('#content').innerHTML, />1 WIN<\/span>/);
assert.doesNotMatch(guided.node('#content').innerHTML, />1 WINS<\/span>/);
await click({dataset:{action:'2',arg:'0'}});
for(let turn=0;turn<200&&!guided.node('#content').innerHTML.includes('>2 WINS</span>');turn++)await click({dataset:{action:'3',arg:'0'}});
assert.match(guided.node('#content').innerHTML, />2 WINS<\/span>/);
const secondSave=guided.storage.get(key);
await click({id:'challenge-stop'});
assert.match(guided.node('#intro-challenge').innerHTML,/Try the first adventure challenge/);
assert.equal(guided.storage.get(key),secondSave,'Closing guidance must not reset or change game progress');
console.log('PASS: optional challenge follows actual training and resolved battle, then closes without changing save');
