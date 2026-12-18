import {smtpSettings,validateHelpDeskRecipient} from './smtp-settings.mjs';

// Lazy initialization keeps an unavailable or misconfigured mail provider from
// taking down login, inspections and offline synchronization.
async function defaultTransport(options){const {default:nodemailer}=await import('nodemailer');return nodemailer.createTransport(options);}
function createSmtpClient(env,transportFactory){
 let pending;
 const get=()=>{
  if(!pending)pending=Promise.resolve().then(async()=>{const settings=smtpSettings(env);return {settings,transport:await transportFactory(settings.options)};}).catch(error=>{pending=undefined;throw error;});
  return pending;
 };
 return {
  async verify(){const {transport}=await get();return transport.verify();},
  async send(message,recipient){
   validateHelpDeskRecipient(recipient);
   const {settings,transport}=await get();
   const result=await transport.sendMail({...message,from:settings.from});
   const accepted=Array.isArray(result?.accepted)&&result.accepted.some(address=>String(address).trim().toLowerCase()===recipient.toLowerCase());
   if(!accepted)throw Object.assign(Error('SMTP did not accept the requested recipient.'),{code:'SMTP_RECIPIENT'});
   return result;
  }
 };
}
export function createInviteMailer(env=process.env,{transportFactory=defaultTransport}={}){
 // Preserve the existing invitation behavior: no configured SMTP means no invitation.
 try{smtpSettings(env);}catch{return null;}
 const client=createSmtpClient(env,transportFactory);
 return async ({name,email,password,loginUrl})=>client.send({to:{name,address:email},subject:'Your JAG workspace access',text:`Hello ${name},\n\nYou have been invited to the JAG Mechanical Building Services workspace.\n\nSign in: ${loginUrl}\nEmail: ${email}\nTemporary password: ${password}\n\nSign in with your email and temporary password within 7 days. You will be asked to choose a new password before accessing the workspace. Do not share these credentials.\n\nJAG · Xoftics`},email);
}
export function createReportMailer(env=process.env,{transportFactory=defaultTransport}={}){
 try{smtpSettings(env);}catch{return null;}
 const client=createSmtpClient(env,transportFactory);
 return message=>client.send({...message,to:{address:message.to}},message.to);
}
export function createHelpDeskMailer(env=process.env,{transportFactory=defaultTransport}={}){
 const client=createSmtpClient(env,transportFactory);
 const send=async message=>client.send(message,message.to);
 send.verify=()=>client.verify();
 return send;
}
