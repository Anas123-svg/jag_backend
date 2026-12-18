import {createVercelHandler} from '../src/vercel-handler.mjs';
import {mongoSettings} from '../src/config.mjs';
import {connectMongo} from '../src/mongo-store.mjs';
import {createAuth} from '../src/auth.mjs';
import {helpDeskRecipient} from '../src/smtp-settings.mjs';
import {createInviteMailer,createHelpDeskMailer,createReportMailer} from '../src/mail.mjs';

export default createVercelHandler({initialize:async(env,settings)=>{
 let store;
 try{mongoSettings(env);}catch(e){throw Object.assign(e,{stage:'config'});}
 try{
  store=await connectMongo({env});
  const auth=createAuth({store,sendInvite:createInviteMailer(env),loginUrl:settings.loginUrl,production:true});
  try{await store.initialize();await auth.bootstrap({email:env.JAG_ADMIN_EMAIL,password:env.JAG_ADMIN_PASSWORD,name:env.JAG_ADMIN_NAME||'JAG Administrator'});}catch(e){throw Object.assign(e,{stage:'bootstrap'});}
  return {store,auth,sendReport:createReportMailer(env),sendHelpDesk:createHelpDeskMailer(env),helpDeskTo:helpDeskRecipient(env)};
 }catch(e){try{await store?.close();}catch{}throw e;}
}});
