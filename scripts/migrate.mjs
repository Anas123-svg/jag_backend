import {connectMongo} from '../src/mongo-store.mjs';
import {classifyMongoError} from '../src/mongo-connection.mjs';
let store;try{store=await connectMongo();await store.initialize();console.log('JAG collections, indexes and workspace migrations complete.');}catch(e){console.error(e.kind?e.message:classifyMongoError(e).hint);process.exitCode=1;}finally{await store?.close();}
