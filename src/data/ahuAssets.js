export const isAhuAsset = asset => Boolean(asset && [asset.type,asset.category].some(v=>/^(ahu|air handling units?|air handling plant|mvhr)$/i.test(String(v||'').trim())));
export const isAhuKind = kind => ['AHU_PPM','AHU_CHECKLIST'].includes(kind);
export function ahuAssetLocation(asset,building) {return [building?.name,asset?.floor,asset?.room,asset?.description].filter(Boolean).join(' — ');}
export function ahuAssetDefaults(kind,asset,building,project) {
 if(kind==='AHU_PPM')return {'ahu-site':project?.name||'','ahu-unit':asset?.tag||'','ahu-plant-room':asset?ahuAssetLocation(asset,building):''};
 if(kind==='AHU_CHECKLIST')return {'ahu-checklist-unit':asset?[asset.tag,ahuAssetLocation(asset,building)].filter(Boolean).join(' — '):building?.name||''};
 return {};
}
export function validateAhuTarget(kind,asset,assetId) {
 if(isAhuKind(kind)&&(!assetId||!isAhuAsset(asset)))throw Error('Choose an AHU unit for this inspection.');
 if(kind&&!isAhuKind(kind)&&isAhuAsset(asset))throw Error('Choose a building asset for this inspection type, not an AHU unit.');
}
