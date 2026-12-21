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
async function feeds(rel,getFile=get){
  const v=rel.tag_name.slice(1), prefix=base(rel.tag_name);
  const files=new Map(rel.assets.map(a=>[a.name,a]));
  const buffers={};
  for(const name of [...Object.values(kinds).map(s=>'Artifice_'+v+'_'+s),'Artifice_aarch64.app.tar.gz','Artifice_x64.app.tar.gz','latest.json','latest-windows.json','latest-darwin.json']){
    const asset=files.get(name);
    assert.equal(asset?.browser_download_url,prefix+name);
    const hash=createHash('sha256'),parts=[];
    const response=await getFile(prefix+name);
    for await(const chunk of response.body){
      hash.update(chunk);
      if(name.endsWith('.json'))parts.push(chunk);
    }
    assert.equal('sha256:'+hash.digest('hex'),asset.digest,name);
    if(name.endsWith('.json')){
      const body=Buffer.concat(parts);
      const current=await getFile('https://github.com/'+repo+'/releases/latest/download/'+name);
      assert(body.equals(Buffer.from(await current.arrayBuffer())),name+' is stale');
      buffers[name]=JSON.parse(body);
      assert.equal(buffers[name].version,v);
    }
  }
  const all=buffers['latest.json'].platforms;
  for(const os of ['darwin','windows']){
    const group=buffers['latest-'+os+'.json'].platforms;
    for(const arch of ['x86_64','aarch64']){
      const key=os+'-'+arch,arm=arch==='aarch64',mac=os==='darwin';
      const file=mac?'Artifice_'+(arm?'aarch64':'x64')+'.app.tar.gz':'Artifice_'+v+'_'+(arm?'arm64':'x64')+'-setup.exe';
      const sig=(await (await getFile(prefix+file+'.sig')).text()).trim();
      assert(sig.length>80);
      for(const k of [key,key+(mac?'-app':'-nsis')]){
        assert.deepEqual(group[k],{url:prefix+file,signature:sig});
        assert.deepEqual(all[k],group[k]);
      }
    }
  }
}
async function verifyFixtures(){
  const tag='v0.9.1',rel=fixture(tag), data=new Map(), all={};
  const current='https://github.com/'+repo+'/releases/latest/download/';
  function add(name,body){
    const address=base(tag)+name;
    data.set(address,body);
    if(name.endsWith('.json')) data.set(current+name,body);
    rel.assets.push({name,browser_download_url:address,digest:'sha256:'+createHash('sha256').update(body).digest('hex')});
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
const browser=await chromium.launch({channel:'chrome'});
async function check(rel,good,cpu){
  const page=await browser.newPage();
  try{
    if(cpu)await page.addInitScript(cpu=>{
      Object.defineProperty(navigator,'userAgent',{value:cpu==='x86'?'Macintosh':'Windows'});
      Object.defineProperty(navigator,'userAgentData',{value:{getHighEntropyValues:async()=>({architecture:cpu})}});
    },cpu);
    if(url)await page.route(endpoint,route=>rel?route.fulfill({json:rel}):route.abort());
    await page.goto(url||'https://www.tryartifice.com/download',{waitUntil:'domcontentloaded'});
    const links=page.locator('a[data-installer]');
    await page.waitForFunction(()=>document.querySelector('#release-status:is([hidden])')||document.querySelector('#release-status a'),null,{timeout:15000});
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
    for(const [k,href] of await links.evaluateAll(list=>list.map(a=>[a.dataset.installer,a.href]))){
      assert.equal(href,base(tag)+'Artifice_'+tag.slice(1)+'_'+kinds[k]);
      seen.add(k);
    }
    assert.equal(seen.size,4);
    assert.equal(await page.locator('.builds-meta .version').textContent(),tag.slice(1));
    assert(!(await page.locator('main').textContent()).includes('… MB'));
  }finally{await page.close()}
}
try{
  if(url){
    await verifyFixtures();
    for(const v of ['v0.1.9','v0.9.1','v0.10.0'])await check(fixture(v),true);
    for(const change of [r=>r.assets.pop(),r=>r.assets.push(r.assets[1]),r=>r.assets[0].browser_download_url='https://example.org/old',r=>r.draft=true,r=>r.prerelease=true]){
      const r=fixture('v0.9.1');change(r);await check(r,false);
    }
    await check(fixture('v0.9.1.1'),false);
    await check(null,false);
    for(const cpu of ['x86','arm'])await check(fixture('v0.9.1'),true,cpu);
    console.log('PASS 12 download scenarios');
  }else{
    const rel=await (await get(endpoint)).json();
    assert.equal(rel.tag_name,process.env.EXPECTED_TAG);
    await check(rel,true);
    await feeds(rel);
    console.log('PASS public downloads and feeds',rel.tag_name);
  }
}finally{await browser.close()}
