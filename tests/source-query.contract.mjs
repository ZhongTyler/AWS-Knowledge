import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {checkedSource} from '../system/maintenance/checklists/source-query-guard.mjs';
import {prepareWriter,assembleRaw} from '../system/maintenance/checklists/assemble-raw.mjs';

const prefix='https://'+'mp.weixin.qq.com/s?__biz=b&mid=m&idx=i&sn=s';
const keys='pass_ticket exportkey abtest_cookie sessionid ranksessionid imatabkey session_us poc_token'.split(' ');
const sample='---\ncreated: 2026-12-16\n---\n'+'body\n'.repeat(90);
const denied=/source_query_rejected/;
test('exact source query boundary and byte preservation',()=>{
  for(const key of keys)for(const join of ['&','&amp;','?']){
    assert.throws(()=>checkedSource(Buffer.from(sample+prefix+join+key.toUpperCase()+'=sentinel')),denied);
  }
  for(const text of [prefix+'#part',prefix+'&sessionid=',prefix+'&mysessionid=x',prefix.replace('qq.com','qq.com.invalid')+'&sessionid=x']){
    const input=Buffer.from(text);assert.ok(checkedSource(input)===input);
  }
});
test('fresh admissions fail before output and do not echo values',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'query-contract-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const full=p=>path.join(root,p),put=(p,data)=>fs.writeFileSync(full(p),data);
  const dir='system/maintenance/checklists';
  fs.mkdirSync(full(dir),{recursive:true});fs.mkdirSync(full('Clippings'),{recursive:true});
  for(const name of ['clippings-path-resolver','normalize-clippings','prepare-clippings-batch','source-content-audit']){
    fs.copyFileSync(path.resolve(import.meta.dirname,'..',dir,name+'.ps1'),full(dir+'/'+name+'.ps1'));
  }
  function check(name,args){
    const r=spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',full(dir+'/'+name+'.ps1'),...args],{encoding:'utf8'});
    assert.ok(r.status!==0 && denied.test(r.stderr+r.stdout) && !(r.stderr+r.stdout).includes('sentinel'),name);
  }
  const source='Clippings/20261216-Example.md';
  put('Clippings/Example.md',sample+prefix+'&sessionid=sentinel');
  check('normalize-clippings',['-Apply']);assert.ok(!fs.existsSync(full(source)));
  fs.renameSync(full('Clippings/Example.md'),full(source));
  check('normalize-clippings',['-Path',source]);
  put('review.md','### Topic\n#### 第1批：x（1篇）\n- Example\n');
  check('prepare-clippings-batch',['-ReviewPath','review.md','-Topic','Topic','-BatchNumber','1','-OutputPath','batch.json']);
  check('source-content-audit',['-Action','manifest','-SourcePath',source,'-ManifestPath','manifest.json']);
  put('run.json',JSON.stringify({items:[source]}));
  assert.throws(()=>prepareWriter(root,'run.json'),denied);
  assert.throws(()=>assembleRaw(root,{source,output:'out.md'}),denied);
  for(const p of ['raw-bodies','out.md','manifest.json','batch.json'])assert.ok(!fs.existsSync(full(p)));
  put(source,sample+prefix);
  assert.equal(prepareWriter(root,'run.json').status,'prepared');
  assert.equal(fs.readFileSync(full(source),'utf8'),sample+prefix);
});
import {syncSkippedSources} from '../system/maintenance/checklists/ingest-skipped-sources.mjs';
test('skipped register rejects new query without changing historical rows',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'query-register-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const source='Clippings/20261216-Example.md',register=path.join(root,'system/registry/skipped-sources.md');
  fs.mkdirSync(path.dirname(register),{recursive:true});fs.mkdirSync(path.join(root,'Clippings'));
  fs.writeFileSync(register,'# Existing\n');
  fs.writeFileSync(path.join(root,'package.json'),JSON.stringify({sections:{scoring:{semantic:{rows:[{source,A1:2,A2:2,A3:1,B1:1,B2:1,total:'6'}]}}}}));
  const run={package_data:{path:'package.json'}},choice={source,disposition:'skipped',registration:{source:'Fixture'},skip_reason:'Fixture'};
  const submit=url=>{
    fs.writeFileSync(path.join(root,source),'---\nsource: "'+url+'"\n---\n# Test\n');
    return syncSkippedSources(root,run,[choice]);
  };
  assert.throws(()=>submit(prefix+'&amp;poc_token=sentinel'),denied);
  assert.equal(fs.readFileSync(register,'utf8'),'# Existing\n');
  assert.equal(submit(prefix).added,1);
  assert.ok(fs.readFileSync(register,'utf8').includes(prefix));
});
