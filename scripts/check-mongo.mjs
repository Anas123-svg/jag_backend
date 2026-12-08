import {mongoSettings} from '../src/config.mjs';
import {classifyMongoError} from '../src/mongo-connection.mjs';
import {connectWithDnsFallback} from '../src/mongo-dns.mjs';
let client;
try{
 const settings=mongoSettings();const {MongoClient}=await import('mongodb');
 client=await connectWithDnsFallback({settings,createClient:(uri,options)=>new MongoClient(uri,options)});
 await client.db(settings.dbName).command({ping:1});
 const hello=await client.db(settings.dbName).admin().command({hello:1});
 if(!hello.setName&&hello.msg!=='isdbgrid')throw Error('Replica set required');
 console.log('MongoDB authentication, ping and replica-set checks passed. No records modified.');
}catch(e){console.error('MongoDB check failed:',e.kind?e.message:classifyMongoError(e).hint);process.exitCode=1;}finally{await client?.close();}
