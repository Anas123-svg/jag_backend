import {isCloudinaryImageUrl} from './utils/mediaUrls.js';
const fault=(message,httpStatus=400)=>Object.assign(new Error(message),{httpStatus});
export function rejectEmbeddedImages(value){
 // Includes base64 in HTML attributes, JSON strings, signatures, nested TMV cells, etc.
 const stack=[value];while(stack.length){const item=stack.pop();if(typeof item==='string'&&/data:image\//i.test(item))throw fault('Image bytes are not accepted. Upload to Cloudinary first, then save the URL.',422);if(item&&typeof item==='object')for(const v of Object.values(item))stack.push(v);}
}
export function validateMediaWrite(operation,args){
 rejectEmbeddedImages(args);
 const payload=args.at(-1);if(!payload||typeof payload!=='object')return;
 // Project photos must be Cloudinary URLs. No provider credentials are needed.
 if(['createProject','updateProject'].includes(operation)&&payload.imageUrl&&!isCloudinaryImageUrl(payload.imageUrl))throw fault('Project photo must be a valid URL from Cloudinary.',422);
}
