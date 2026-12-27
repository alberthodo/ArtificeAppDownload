// Accept only assets from a published release in the official distribution repository.
import assert from 'node:assert/strict';
import {createHash,createPublicKey,verify} from 'node:crypto';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,appendFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const repo='alberthodo/ArtificeAppDownload';
const root='https://github.com/'+repo+'/releases/download/';
const sha=b=>createHash('sha256').update(b).digest('hex');
const key=Buffer.from('RWToKphdRy4QDTomSR6rIKul2PoWPZF7FqMCpOjc/112AKDdrCEhHiW6','base64');
const pub=createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),key.subarray(10)]),format:'der',type:'spki'});
const lines=value=>Buffer.from(value,'base64').toString().trim().split(/\r?\n/);
function checkSignature(data,value){
  const [,line,comment,global]=lines(value);
  const sig=Buffer.from(line,'base64');
  assert.equal(sig.subarray(0,2).toString(),'ED');
  assert.deepEqual(sig.subarray(2,10),key.subarray(2,10));
  const hash=createHash('blake2b512').update(data).digest();
  assert(verify(null,hash,pub,sig.subarray(10)));
  assert(comment.startsWith('trusted comment: '));
  assert(verify(null,Buffer.concat([sig.subarray(10),Buffer.from(comment.slice(17))]),pub,Buffer.from(global,'base64')));
}
const alias='v0.9.2+feeds';
const tag=process.env.TAG===alias?'v0.9.2':process.env.TAG||'latest';
assert(tag==='latest'||/^v\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(tag));
const response=await fetch('https://api.github.com/repos/'+repo+'/releases/'+(tag==='latest'?tag:'tags/'+tag),{headers:process.env.GH_TOKEN?{authorization:'Bearer '+process.env.GH_TOKEN}:{}});
assert(response.ok,'Release lookup failed '+response.status);
let rel=await response.json();
if(tag==='latest'&&rel.tag_name===alias){
  assert(!rel.draft&&!rel.prerelease&&rel.published_at);
  const source=await fetch('https://api.github.com/repos/'+repo+'/releases/tags/v0.9.2');
  assert(source.ok);rel=await source.json();
  assert.equal(rel.tag_name,'v0.9.2');
}
assert(!rel.draft&&!rel.prerelease&&rel.published_at&&/^v\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(rel.tag_name));
assert(tag==='latest'||rel.tag_name===tag);
const version=rel.tag_name.slice(1);
const prefix=root+rel.tag_name+'/';
const os=process.argv[2];
assert(['macOS','Windows'].includes(os));
const mac=os==='macOS';
const leaf=mac?'latest-darwin.json':'latest-windows.json';
function output(name,value){
  if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,name+'='+value+'\n');
  else console.log(name+'='+value);
}
function record(name){
  const matches=rel.assets.filter(a=>a.name===name);
  assert.equal(matches.length,1,name);
  const a=matches[0];
  assert(a.browser_download_url===prefix+name&&a.state==='uploaded'&&a.size>0&&a.size<=536870912&&/^sha256:[a-f0-9]{64}$/.test(a.digest));
  return a;
}
const meta=record(leaf);
if(meta.label?.startsWith('Fallback ')){
  console.log('Skipping held platform',os,meta.label);
  output('skip','true');process.exit(0);
}
assert(!meta.label);
const fingerprint=sha(JSON.stringify([rel.id,os,meta.digest,rel.assets.map(a=>[a.name,a.digest,a.label])]));
if(process.argv[3]==='probe'){output('identity',fingerprint);process.exit(0);}
if(process.env.IDENTITY)assert.equal(fingerprint,process.env.IDENTITY);
const temp=mkdtempSync(join(tmpdir(),'artifice-catalog-'));
async function file(name){
  const asset=record(name);
  let data;
  if(process.env.LOCAL_PACKAGES&&!process.env.GITHUB_ACTIONS)data=readFileSync(join(process.env.LOCAL_PACKAGES,name));
  else{
    const r=await fetch(prefix+name,{signal:AbortSignal.timeout(180000)});
    assert(r.ok&&r.url.startsWith('https://'),name);
    data=Buffer.from(await r.arrayBuffer());
  }
  assert.equal(data.length,asset.size);
  assert.equal('sha256:'+sha(data),asset.digest);
  return data;
}
const run=(cmd,...args)=>execFileSync(cmd,args,{timeout:120000,stdio:'inherit'});
try{
  const feed=JSON.parse(await file(leaf));
  assert.equal(feed.version,version);
  const pinned=mac&&version==='0.9.2'? JSON.parse(await file('latest.json')):null;
  const files=[];
  for(const arch of ['arm64','x64']){
    const cpu=arch==='arm64'&&mac?'aarch64':arch;
    const name='Artifice_'+version+'_'+cpu+(mac?'.dmg':'-setup.exe');
    const update=mac?'Artifice_'+cpu+'.app.tar.gz':name;
    const data=await file(name),archive=mac?await file(update):data;
    const signature=(await file(update+'.sig')).toString().trim();
    const platform=(mac?'darwin':'windows')+'-'+(arch==='arm64'?'aarch64':'x86_64');
    for(const alias of [platform,platform+(mac?'-app':'-nsis')])
      assert.deepEqual(feed.platforms[alias],{url:prefix+update,signature});
    if(pinned?.version===version){
      for(const alias of [platform,platform+'-app'])
        assert.deepEqual(pinned.platforms[alias],{url:prefix+update,signature});
    }
    checkSignature(archive,signature);
    const path=join(temp,name);
    writeFileSync(path,data);
    if(mac){
      run('/usr/bin/codesign','--verify','--strict','-R','=anchor apple generic and certificate leaf[subject.OU] = "9X3M2JLM8B"',path);
      run('/usr/sbin/spctl','--assess','--type','open','--context','context:primary-signature',path);
      run('/usr/bin/xcrun','stapler','validate',path);
    }else if(version!=='0.9.1'){
      process.env.CATALOG_INSTALLER=path;
      run('pwsh','-NoProfile','-NonInteractive','-Command',"$s=Get-AuthenticodeSignature -LiteralPath $env:CATALOG_INSTALLER; if($s.Status -ne 'Valid' -or !$s.TimeStamperCertificate -or $s.SignerCertificate.GetNameInfo('SimpleName',$false) -ne 'Ingenium Art LLC'){exit 1}");
    }
    // Old managed Macs read the versioned shared feed. Never enable a
    // 0.9.2 assignment for them until that URL offers the verified archive.
    const manual=mac?!!pinned&&pinned.version!==version:version==='0.9.1';
    files.push({arch,digest:sha(data),size:data.length,updater:manual?null:sha(archive)});
  }
  output('package',JSON.stringify({platform:os,version,files}));
}finally{rmSync(temp,{recursive:true,force:true});}
