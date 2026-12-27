// The label is only a version pointer. Require a matching feed digest on the
// original stable release, and derive all download URLs from the fixed repo.
export const REPO = 'alberthodo/ArtificeAppDownload';
export const RELEASES_URL = 'https://github.com/' + REPO + '/releases';
export const api = 'https://api.github.com/repos/' + REPO + '/releases/';
export const kinds = {
  darwin: {'mac-arm':'aarch64.dmg','mac-intel':'x64.dmg'},
  windows: {'win-x64':'x64-setup.exe','win-arm':'arm64-setup.exe'}
};
const tagRE = /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
function valid(rel) {
  if (!rel || rel.draft || rel.prerelease || !tagRE.test(rel.tag_name) ||
      !Number.isFinite(Date.parse(rel.published_at)) || !Array.isArray(rel.assets))
    throw Error('Invalid release');
}
export function asset(rel,name) {
  const hits=rel.assets.filter(a=>a.name===name);
  const file=hits[0];
  if (hits.length!==1 || file.state!=='uploaded' || !(file.size>0) ||
      (file.browser_download_url!==RELEASES_URL+'/download/'+rel.tag_name+'/'+name &&
        !(rel.tag_name===compatibilityTag && file.browser_download_url===RELEASES_URL+'/download/'+encodeURIComponent(compatibilityTag)+'/'+name)))
    throw Error('Missing or invalid '+name);
  return file;
}
export async function requestRelease(path) {
  const r=await fetch(api+path,{cache:'no-store',signal:AbortSignal.timeout(12000),headers:{Accept:'application/vnd.github+json'}});
  if (!r.ok) throw Error('Release request failed');
  return r.json();
}
// Only the desktop updater's legacy feed needs a separate Latest tag.
export const compatibilityTag='v0.9.2+feeds';
export async function canonicalRelease(rel,read=requestRelease) {
  if(rel?.tag_name!==compatibilityTag)return rel;
  if(rel.draft||rel.prerelease||!rel.published_at)throw Error('Invalid feed snapshot');
  const original=await read('tags/v0.9.2');
  valid(original);
  if(original.tag_name!=='v0.9.2')throw Error('Invalid source tag');
  return original;
}
export async function resolvePlatform(rel,os,read=requestRelease) {
  valid(rel);
  const feed='latest-'+os+'.json';
  const routes=rel.assets.filter(a=>a.name===feed);
  if(routes.length>1) throw Error('Ambiguous platform');
  const marker=routes[0]?.label;
  let source=rel;
  if(marker?.startsWith('Fallback ')){
    const tag=marker.slice(9);
    if(!tagRE.test(tag) || tag.localeCompare(rel.tag_name,'en',{numeric:true})>=0)
      throw Error('Invalid fallback');
    const held=asset(rel,feed);
    source=await read('tags/'+tag);
    valid(source);
    const original=asset(source,feed);
    if(source.tag_name!==tag || !/^sha256:[a-f0-9]{64}$/.test(held.digest) ||
       original.digest!==held.digest || original.label?.startsWith('Fallback '))
      throw Error('Unverified fallback');
  }
  const version=source.tag_name.slice(1), files={};
  for(const [key,suffix] of Object.entries(kinds[os])){
    const file=asset(source,'Artifice_'+version+'_'+suffix);
    files[key]={url:file.browser_download_url,mb:Math.round(file.size/1e6),bytes:file.size,version};
  }
  return {version,files,source};
}
export async function resolveRelease(rel,read=requestRelease) {
  rel=await canonicalRelease(rel,read);
  valid(rel);
  const files={},versions={},missing=[];
  await Promise.all(Object.keys(kinds).map(async os=>{
    try {
      const platform=await resolvePlatform(rel,os,read);
      Object.assign(files,platform.files);
      versions[os]=platform.version;
    } catch { missing.push(os==='darwin'?'Mac':'Windows'); }
  }));
  if(!Object.keys(files).length) throw Error('No complete platform');
  return {version:rel.tag_name.slice(1),date:rel.published_at,files,versions,missing};
}
