import {readFile} from 'node:fs/promises';
import {connectMongo} from './mongo-store.mjs';
const file=process.argv[2];if(!file)throw Error('Usage: npm run import:browser -- /path/to/jag-demo-backup.json');
const backup=JSON.parse(await readFile(file,'utf8'),(k,v)=>{if(['__proto__','prototype','constructor'].includes(k))throw Error('Unsafe backup key.');return v;});
const store=await connectMongo({uri:process.env.MONGODB_URI,dbName:process.env.MONGODB_DB||'jag'});
try{await store.initialize(backup);console.log('Browser backup imported into MongoDB.');}finally{await store.close();}
