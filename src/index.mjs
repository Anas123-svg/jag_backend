import dns from "node:dns";
import {connectMongo} from './mongo-store.mjs';
import {createJagServer} from './http.mjs';
import {createAuth} from './auth.mjs';
import {createInviteMailer} from './mail.mjs';
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||4000);
// Use public DNS resolvers for MongoDB Atlas SRV/TXT lookups.
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const store=await connectMongo({uri:process.env.MONGODB_URI,dbName:process.env.MONGODB_DB||'jag'});
const auth=createAuth({store,sendInvite:createInviteMailer(),loginUrl:process.env.JAG_FRONTEND_URL||'http://localhost:3017'});
try{await store.initialize();await auth.bootstrap({email:process.env.JAG_ADMIN_EMAIL,password:process.env.JAG_ADMIN_PASSWORD,name:process.env.JAG_ADMIN_NAME||'JAG Administrator'});}catch(e){await store.close();throw e;}
const server=createJagServer({store,auth});
server.requestTimeout=180000;
server.listen(port,host,()=>console.log(`JAG standalone API: http://${host}:${port} (MongoDB)`));
let stopping=false;async function shutdown(){if(stopping)return;stopping=true;server.close(async()=>{await store.close();process.exit(0);});setTimeout(()=>process.exit(1),10000).unref();}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
server.on('error',async e=>{console.error(e.message);await store.close();process.exitCode=1;});
