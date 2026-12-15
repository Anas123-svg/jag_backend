import {isCloudinaryImageUrl} from './utils/mediaUrls.js';
const fault=(message,httpStatus=400)=>Object.assign(new Error(message),{httpStatus});
export function rejectEmbeddedImages(value){
 // Includes base64 in HTML attributes, JSON strings, signatures, nested TMV cells, etc.
 const stack=[value];while(stack.length){const item=stack.pop();if(typeof item==='string'&&/data:image\//i.test(item))throw fault('Image bytes are not accepted. Upload to Cloudinary first, then save the URL.',422);if(item&&typeof item==='object')for(const v of Object.values(item))stack.push(v);}
}
export function validateMediaWrite(operation,args){
 rejectEmbeddedImages(args);
 const payload=args.at(-1);if(!payload||typeof payload!=='object')return;
 // Supplemental AHU question evidence is an array of delivery URLs, not an
 // answer replacement or embedded binary. Existing dedicated photo fields and
 // historic HXC/FCU keys retain their existing validation rules.
 if(['createInspection','updateInspection'].includes(operation)){
  for(const [key,value] of Object.entries(payload.answers||{})){
   if(key==='checklist:signature'&&value!==''&&!isCloudinaryImageUrl(value))
    throw fault('Engineer signature must be a Cloudinary image URL.',422);
   if(key!=='inspection:photos'&&!key.endsWith(':question:photos'))continue;
   if(!Array.isArray(value)||value.length>10||value.some(url=>!isCloudinaryImageUrl(url)))
    throw fault('Question photographs must be an array of up to 10 valid Cloudinary image URLs.',422);
  }
 }
 // Project photos must be Cloudinary URLs. No provider credentials are needed.
 if(['createProject','updateProject'].includes(operation)&&payload.imageUrl&&!isCloudinaryImageUrl(payload.imageUrl))throw fault('Project photo must be a valid URL from Cloudinary.',422);
}
