import {connectMongo} from './mongo-store.mjs';
import {createJagServer} from './http.mjs';
import {createAuth} from './auth.mjs';
import {createInviteMailer,createHelpDeskMailer,createReportMailer} from './mail.mjs';
import {helpDeskRecipient} from './smtp-settings.mjs';
import {serverSettings} from './config.mjs';
import {classifyMongoError} from './mongo-connection.mjs';
let store,server,stopping=false;
async function shutdown(){
 if(stopping)return;stopping=true;
 const timer=setTimeout(()=>{server?.closeAllConnections();process.exit(1);},15000);timer.unref();
 try{if(server?.listening)await new Promise(resolve=>server.close(resolve));await store?.close();clearTimeout(timer);process.exitCode=0;}catch{process.exitCode=1;}
}
try{
 const {host,port,production,loginUrl}=serverSettings();
 const existingOnly=process.argv.includes('--existing-workspace');
 if(existingOnly&&!['127.0.0.1','localhost','::1'].includes(host))throw Error('Use a loopback host for an existing development workspace.');
 store=await connectMongo({existingOnly});
 const auth=createAuth({store,sendInvite:createInviteMailer(),loginUrl,production});
 if(!existingOnly){
  await store.initialize();
  await auth.bootstrap({email:process.env.JAG_ADMIN_EMAIL,password:process.env.JAG_ADMIN_PASSWORD,name:process.env.JAG_ADMIN_NAME||'JAG Administrator'});
 }
 server=createJagServer({store,auth,sendReport:createReportMailer(),sendHelpDesk:createHelpDeskMailer(),helpDeskTo:helpDeskRecipient()});
 server.requestTimeout=180000;server.headersTimeout=30000;server.keepAliveTimeout=5000;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,()=>{server.removeListener('error',reject);resolve();});});
 console.log(`JAG standalone API listening on ${host}:${port} (${production?'production':'development'})`);
 process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
 server.on('error',()=>{console.error('JAG HTTP server error.');void shutdown();});
}catch(e){
 // Never dump Mongo topology objects or connection credentials to hosting logs.
 const known=e.kind||!e.name?.startsWith('Mongo');
 console.error(`JAG startup failed: ${known&&e instanceof Error&&!/mongodb(?:\+srv)?:\/\//i.test(e.message)?e.message:classifyMongoError(e).hint}`);
 try{await store?.close();}catch{}process.exitCode=1;
}
