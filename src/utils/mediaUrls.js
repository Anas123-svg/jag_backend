export function isCloudinaryImageUrl(value, cloudName) {
 if(typeof value!=='string'||value.length>2048)return false;
 try { const u=new URL(value);const p=u.pathname.split('/');return u.protocol==='https:'&&u.hostname==='res.cloudinary.com'&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash&&(!cloudName||p[1]===cloudName)&&/^[a-zA-Z0-9_-]+$/.test(p[1])&&p[2]==='image'&&p[3]==='upload'&&/^v\d+$/.test(p[4])&&p.length>=6&&p.slice(5).every(x=>/^[a-zA-Z0-9_.-]+$/.test(x)&&x!=='.'&&x!=='..')&&/\.(?:jpe?g|png|webp|gif|avif)$/i.test(p.at(-1))&&!/[\s<>"'\\]/.test(value); }catch{return false;}
}
export const isLegacyImageData=value=>typeof value==='string'&&/^data:image\/(?:jpeg|png|webp|gif|avif);base64,[a-z0-9+/=]+$/i.test(value);
export const isDisplayableImage=value=>isLegacyImageData(value)||isCloudinaryImageUrl(value);
