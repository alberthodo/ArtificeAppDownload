import {pathToFileURL} from 'node:url';
// Pass a local preview URL for fixture tests. Without one verify the public release.
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {chromium}=createRequire((process.env.PLAYWRIGHT_ROOT||process.cwd())+'/package.json')('playwright-core');
const url=process.argv[2], repo='alberthodo/ArtificeAppDownload';
const endpoint='https://api.github.com/repos/'+repo+'/releases/latest';
const kinds={'mac-arm':'aarch64.dmg','mac-intel':'x64.dmg','win-x64':'x64-setup.exe','win-arm':'arm64-setup.exe'};
const base=tag=>'https://github.com/'+repo+'/releases/download/'+tag+'/';
function fixture(tag){
  const assets=Object.values(kinds).map(s=>{
    const name='Artifice_'+tag.slice(1)+'_'+s;
    return {name,browser_download_url:base(tag)+name,size:12300000,state:'uploaded'};
  });
  return {tag_name:tag,published_at:new Date().toISOString(),assets};
}
async function get(address){
  const res=await fetch(address,{cache:'no-store'});
  assert(res.ok,address+' returned '+res.status);
  return res;
}
import {asset,canonicalRelease,resolvePlatform,requestRelease,api} from '../site/js/platforms.js';
export async function feeds(rel,getFile=get,read=requestRelease){
  const snapshot=rel;
  rel=await canonicalRelease(snapshot,read);
  const seen=new Map();
  async function load(release,name){
    const a=asset(release,name),address=a.browser_download_url;
    if(!seen.has(address)){
      const hash=createHash('sha256'),parts=[];
      const res=await getFile(address);
      for await(const chunk of res.body){
        hash.update(chunk);
        if(/\.(json|sig)$/.test(name))parts.push(chunk);
      }
      assert.equal('sha256:'+hash.digest('hex'),a.digest,name);
      seen.set(address,Buffer.concat(parts));
    }
    return seen.get(address);
  }
  async function manifest(name){
    const body=await load(snapshot,name);
    const current=await getFile('https://github.com/'+repo+'/releases/latest/download/'+name);
    assert(body.equals(Buffer.from(await current.arrayBuffer())),name+' is stale');
    return JSON.parse(body);
  }
  async function verify(doc,source,systems){
    const v=source.tag_name.slice(1),prefix=base(source.tag_name),expected={};
    assert.equal(doc.version,v);
    for(const os of systems){
      const platform=await resolvePlatform(source,os,read);
      assert.equal(platform.version,v);
      for(const f of Object.values(platform.files))await load(source,f.url.split('/').pop());
      for(const arch of ['x86_64','aarch64']){
        const key=os+'-'+arch,arm=arch==='aarch64',mac=os==='darwin';
        const file=mac?'Artifice_'+(arm?'aarch64':'x64')+'.app.tar.gz':'Artifice_'+v+'_'+(arm?'arm64':'x64')+'-setup.exe';
        await load(source,file);
        const signature=(await load(source,file+'.sig')).toString().trim();
        assert(signature.length>80);
        expected[key]=expected[key+(mac?'-app':'-nsis')]={url:prefix+file,signature};
      }
    }
    assert.deepEqual(doc.platforms,expected);
  }
  const versions={};
  for(const os of ['darwin','windows']){
    const {source,version}=await resolvePlatform(rel,os,read);
    versions[os]=version;
    await verify(await manifest('latest-'+os+'.json'),source,[os]);
  }
  const legacy=await manifest('latest.json'),tag='v'+legacy.version;
  assert(/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag));
  for(const v of Object.values(versions))assert(legacy.version.localeCompare(v,'en',{numeric:true})<=0);
  if(versions.darwin===versions.windows)assert.equal(legacy.version,versions.windows);
  const common=tag===rel.tag_name?rel:await read('tags/'+tag);
  assert.equal(common.tag_name,tag);
  assert.equal(asset(common,'latest.json').digest,asset(snapshot,'latest.json').digest);
  await verify(legacy,common,['darwin','windows']);
  if(snapshot!==rel){
    for(const a of rel.assets.filter(a=>a.name!=='latest.json' && !a.name.startsWith('previous-'))){
      assert.equal(asset(snapshot,a.name).digest,a.digest,'Snapshot mismatch '+a.name);
    }
    const managed=JSON.parse(await load(rel,'latest.json'));
    await verify(managed,rel,['darwin']);
  }
  return versions;
}
async function verifyFixtures(){
  const tag='v0.9.1',rel=fixture(tag), data=new Map(), all={};
  const current='https://github.com/'+repo+'/releases/latest/download/';
  function add(name,body){
    const address=base(tag)+name;
    data.set(address,body);
    if(name.endsWith('.json')) data.set(current+name,body);
    rel.assets.push({name,state:'uploaded',size:body.length,browser_download_url:address,digest:'sha256:'+createHash('sha256').update(body).digest('hex')});
  }
  rel.assets=[];
  for(const os of ['darwin','windows']){
    const platforms={};
    for(const arch of ['x86_64','aarch64']){
      const cpu=arch==='x86_64'?'x64':os==='windows'?'arm64':'aarch64';
      const file=os==='windows'?'Artifice_0.9.1_'+cpu+'-setup.exe':'Artifice_'+cpu+'.app.tar.gz';
      const signature=file.repeat(5);
      if(os==='darwin')add('Artifice_0.9.1_'+cpu+'.dmg','dmg'+cpu);
      add(file,'package'+file);add(file+'.sig',signature);
      const key=os+'-'+arch;
      platforms[key]=platforms[key+(os==='windows'?'-nsis':'-app')]={url:base(tag)+file,signature};
    }
    Object.assign(all,platforms);
    add('latest-'+os+'.json',JSON.stringify({version:'0.9.1',platforms}));
  }
  add('latest.json',JSON.stringify({version:'0.9.1',platforms:all}));
  const read=async address=>new Response(data.get(address));
  await feeds(rel,read);
  for(const address of [current+'latest.json',base(tag)+'Artifice_0.9.1_x64-setup.exe',base(tag)+'Artifice_aarch64.app.tar.gz.sig']){
    const previous=data.get(address);
    data.set(address,'stale');
    await assert.rejects(feeds(rel,read));
    data.set(address,previous);
  }
  console.log('PASS 4 public verification scenarios');
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
const browser=await chromium.launch({channel:'chrome'});
async function check(rel,good,cpu,old,versions={darwin:rel?.tag_name?.slice(1),windows:rel?.tag_name?.slice(1)},canonical){
  const page=await browser.newPage();
  try{
    if(cpu)await page.addInitScript(cpu=>{
      Object.defineProperty(navigator,'userAgent',{value:cpu==='x86'?'Macintosh':'Windows'});
      Object.defineProperty(navigator,'userAgentData',{value:{getHighEntropyValues:async()=>({architecture:cpu})}});
    },cpu);
    if(url)await page.route(api+'**',route=>{
      const address=route.request().url();
      const response=address===endpoint?rel:canonical&&address===api+'tags/'+canonical.tag_name?canonical:old&&address===api+'tags/'+old.tag_name?old:null;
      return response?route.fulfill({json:response}):route.abort();
    });
    await page.goto(url||'https://www.tryartifice.com/download',{waitUntil:'domcontentloaded'});
    const links=page.locator('a[data-installer]');
    await page.waitForFunction(()=>document.querySelector('#release-status:is([hidden])')||document.querySelector('#release-status a')||document.querySelector('[data-installer][data-version]'),null,{timeout:15000});
    assert.equal(await links.count(),10);
    if(!good){
      assert.equal(await page.locator('a[data-start][href]').count(),0);
      assert.equal(await page.locator('#release-status a').count(),1);
      return;
    }
    const tag=rel.tag_name;
    if(cpu){
      const selector=cpu==='x86'?'mac':'windows';
      assert.equal(await page.locator('[data-os-show="'+selector+'"] .actions [data-start]').first().getAttribute('data-installer'),cpu==='x86'?'mac-intel':'win-arm');
    }
    const seen=new Set();
    for(const [k,href] of await links.evaluateAll(list=>list.map(a=>[a.dataset.installer,a.getAttribute('href')]))){
      const v=versions[k.startsWith('mac')?'darwin':'windows'];
      assert.equal(href,v?base('v'+v)+'Artifice_'+v+'_'+kinds[k]:null);
      seen.add(k);
    }
    assert.equal(seen.size,4);
    const {darwin,windows}=versions;
    const label=darwin===windows?darwin:[darwin&&'Mac '+darwin,windows&&'Windows '+windows].filter(Boolean).join(' · ');
    assert.equal(await page.locator('.builds-meta .version').textContent(),label);
    if(darwin&&windows)assert(!(await page.locator('main').textContent()).includes('… MB'));
  }finally{await page.close()}
}
try{
  if(url){
    await verifyFixtures();
    for(const v of ['v0.1.9','v0.9.1','v0.10.0'])await check(fixture(v),true);
    for(const change of [r=>r.assets.pop(),r=>r.assets.push(r.assets[1]),r=>r.assets[0].browser_download_url='https://example.org/old',r=>r.draft=true,r=>r.prerelease=true]){
      const r=fixture('v0.9.1');change(r);
      if(r.draft||r.prerelease)await check(r,false);
      else await check(r,true,null,null,r.assets.length===3?{darwin:'0.9.1'}:{windows:'0.9.1'});
    }
    await check(fixture('v0.9.1.1'),false);
    await check(null,false);
    for(const cpu of ['x86','arm'])await check(fixture('v0.9.1'),true,cpu);
    for(const os of ['darwin','windows']){
      const older=fixture('v0.9.1'),next=fixture('v0.9.2');
      const name='latest-'+os+'.json',digest='sha256:'+'a'.repeat(64);
      const feed=r=>({name,digest,size:123,state:'uploaded',browser_download_url:base(r.tag_name)+name});
      older.assets.push(feed(older));
      next.assets=next.assets.filter(a=>a.name.endsWith(os==='windows'?'.dmg':'.exe'));
      next.assets.push({...feed(next),label:'Fallback v0.9.1'});
      const current=os==='windows'?{darwin:'0.9.2'}:{windows:'0.9.2'};
      await check(next,true,null,older,{...current,[os]:'0.9.1'});
      if(os==='windows'){
        const snapshot={...next,tag_name:'v0.9.2+feeds'};
        await check(snapshot,true,null,older,{...current,windows:'0.9.1'},next);
        await check(snapshot,false,null,older);
      }
      await check(next,true,null,null,current);
      older.assets.at(-1).digest='sha256:'+'b'.repeat(64);
      await check(next,true,null,older,current);
      next.assets.at(-1).label='Fallback v0.9.3';
      await check(next,true,null,older,current);
    }
    console.log('PASS 22 browser scenarios');
  }else{
    const rel=await (await get(endpoint)).json();
    assert.equal(rel.tag_name,process.env.EXPECTED_TAG);
    const versions=await feeds(rel);
    await check(rel,true,null,null,versions);
    console.log('PASS public downloads and feeds',rel.tag_name);
  }
}finally{await browser.close()}
}
