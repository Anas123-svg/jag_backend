import nodemailer from 'nodemailer';
export function createInviteMailer(env=process.env){
 if(!env.SMTP_HOST||!env.SMTP_USER||!env.SMTP_PASSWORD||!env.SMTP_FROM)return null;
 const port=Number(env.SMTP_PORT||465),secure=String(env.SMTP_SECURE??(port===465)).toLowerCase()==='true';
 const transport=nodemailer.createTransport({host:env.SMTP_HOST,port,secure,requireTLS:!secure,auth:{user:env.SMTP_USER,pass:env.SMTP_PASSWORD},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000});
 return async ({name,email,password,loginUrl})=>{const result=await transport.sendMail({from:{name:env.SMTP_FROM_NAME||'JAG',address:env.SMTP_FROM},to:{name,address:email},subject:'Your JAG workspace access',text:`Hello ${name},\n\nYou have been invited to the JAG Mechanical Building Services workspace.\n\nSign in: ${loginUrl}\nEmail: ${email}\nTemporary password: ${password}\n\nSign in with your email and temporary password within 7 days. You will be asked to choose a new password before accessing the workspace. Do not share these credentials.\n\nJAG · Xoftics`});if(!result.accepted?.length)throw Error('SMTP did not accept the recipient');return result;};
}
