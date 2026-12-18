import {applyCors} from './cors.mjs';
import {serverSettings} from './config.mjs';
import {createJagHandler,liveStatus} from './http.mjs';
import {classifyMongoError} from './mongo-connection.mjs';

// Vercel rewrites to /api/jag; preserve the public API pathname, whether
// the platform retains the original URL or exposes the rewrite destination.
export function publicPath(rawUrl){
 const url=new URL(rawUrl||'/', 'http://localhost');
 if(url.pathname==='/api/jag'||url.pathname==='/api/jag.js'){
  const route=url.searchParams.get('__jag_route');
  if(route===null||route==='')return '/';
  if(!/^[a-zA-Z0-9/_-]+$/.test(route))return '/api/invalid';
  return '/api/'+route;
 }
 return url.pathname.replace(/\/$/,'')||'/';
}
function send(res,status,value){res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.statusCode=status;res.end(JSON.stringify(value));}
export function createVercelHandler({initialize,env=process.env,logger=console}){
 let pending;
 const runtimeEnv={...env,NODE_ENV:'production',MONGODB_CONNECT_ATTEMPTS:env.MONGODB_CONNECT_ATTEMPTS||'1',MONGODB_SELECTION_TIMEOUT_MS:env.MONGODB_SELECTION_TIMEOUT_MS||'8000',MONGODB_CONNECT_TIMEOUT_MS:env.MONGODB_CONNECT_TIMEOUT_MS||'8000',MONGODB_MAX_POOL_SIZE:env.MONGODB_MAX_POOL_SIZE||'5'};
 function getHandler(settings){
  if(!pending){pending=Promise.resolve().then(()=>initialize(runtimeEnv,settings)).then(({store,auth,sendHelpDesk,sendReport,helpDeskTo})=>createJagHandler({store,auth,sendHelpDesk,sendReport,helpDeskTo,logger})).catch(e=>{pending=undefined;throw e;});}
  return pending;
 }
 return async function handler(req,res){
  let settings;
  try{
   if(applyCors(req,res))return;
   const path=publicPath(req.url);req.url=path;
   // Liveness is intentionally independent of Mongo and admin bootstrap.
   if((path==='/'||path==='/api')&&req.method==='GET')return send(res,200,{ok:true,service:'JAG API',health:'/api/health'});
   if(path==='/api/live'&&req.method==='GET')return send(res,200,liveStatus);
   if(!path.startsWith('/api/'))return send(res,404,{error:'API route not found.'});
   try{settings=serverSettings(runtimeEnv);}catch{logger.error('JAG Vercel CONFIG: verify JAG_FRONTEND_URL (HTTPS) and PORT.');return send(res,503,{ok:false,code:'CONFIG',error:'Backend environment configuration is incomplete.'});}
   const run=await getHandler(settings);await run(req,res);
  }catch(error){
   const info=classifyMongoError(error);const kind=error.stage==='bootstrap'?'BOOTSTRAP':error.stage==='config'?'CONFIG':error.kind||info.kind;
   // Never log credentials, raw driver topology or user data.
   logger.error(`JAG Vercel ${kind}: ${kind==='BOOTSTRAP'?'Check first-admin environment settings and database initialization.':kind==='CONFIG'?'Check MongoDB environment configuration.':info.hint}`);
   if(!res.headersSent)return send(res,503,{ok:false,code:kind,error:'JAG backend unavailable. Check Vercel runtime logs.'});
   if(!res.writableEnded)res.end();
  }
 };
}
