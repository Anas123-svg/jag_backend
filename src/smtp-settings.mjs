// Strict server-side settings; never include credentials or raw SMTP replies in errors.
const EMAIL=/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/;
export const DEFAULT_HELP_DESK_TO='xoftics@gmail.com';
export function isMailbox(value){return typeof value==='string'&&value.length<=254&&EMAIL.test(value)&&!/[\x00-\x1f\x7f]/.test(value);}
const configFault=message=>Object.assign(Error(message),{code:'SMTP_CONFIG'});
export function helpDeskRecipient(env=process.env){return env.HELP_DESK_TO?.trim()||DEFAULT_HELP_DESK_TO;}
export function validateHelpDeskRecipient(value){if(!isMailbox(value))throw configFault('HELP_DESK_TO must be one complete email address.');return value;}
export function smtpSettings(env=process.env){
 const host=env.SMTP_HOST?.trim(),user=env.SMTP_USER?.trim(),pass=env.SMTP_PASSWORD;
 const from=env.SMTP_FROM?.trim()||user;
 if(!host||!user||!pass)throw configFault('Set SMTP_HOST, SMTP_USER and SMTP_PASSWORD in the backend environment.');
 if(!/^[a-zA-Z0-9.-]+$/.test(host))throw configFault('SMTP_HOST must be a hostname, without a URL scheme or port.');
 if(/[\x00-\x1f\x7f]/.test(user)||!isMailbox(from))throw configFault('Set SMTP_FROM to a complete authorized email address (or use an email address as SMTP_USER).');
 const port=Number(env.SMTP_PORT?.trim()||465);
 if(!Number.isInteger(port)||port<1||port>65535)throw configFault('SMTP_PORT must be a valid TCP port.');
 const secureValue=env.SMTP_SECURE?.trim().toLowerCase();
 if(secureValue&&!['true','false'].includes(secureValue))throw configFault('SMTP_SECURE must be true or false.');
 const secure=secureValue?secureValue==='true':port===465;
 if((port===465&&!secure)||(port===587&&secure))throw configFault('Use SMTP_SECURE=true with port 465, or false with port 587 (STARTTLS).');
 if(env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw configFault('SMTP requires TLS certificate verification. Remove NODE_TLS_REJECT_UNAUTHORIZED=0.');
 const name=env.SMTP_FROM_NAME?.trim()||'JAG.Xoftics';
 if(/[\r\n\x00]/.test(name))throw configFault('SMTP_FROM_NAME must be a single line.');
 return {from:{name,address:from},options:{host,port,secure,requireTLS:!secure,auth:{user,pass},tls:{rejectUnauthorized:true},dnsTimeout:10000,connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000}};
}
export function smtpFailure(error){
 const code=error?.code,command=String(error?.command||'').toUpperCase();
 const numeric=Number(error?.responseCode),responseCode=Number.isInteger(numeric)&&numeric>=400&&numeric<=599?numeric:undefined;
 let kind='SMTP_UNKNOWN',hint='Email delivery could not be confirmed. Check the backend mail test and retry the same request.';
 if(code==='SMTP_CONFIG'){kind='SMTP_CONFIG';hint='Help Desk email configuration is invalid or incomplete. Ask your administrator to check the backend SMTP settings and recipient.';}
 else if(code==='EAUTH'||command.startsWith('AUTH')||[530,534,535,538].includes(responseCode)){kind='SMTP_AUTH';hint='Email authentication failed. Check the sending mailbox and its SMTP application password.';}
 else if(code==='ETLS'||['CERT_HAS_EXPIRED','ERR_TLS_CERT_ALTNAME_INVALID','SELF_SIGNED_CERT_IN_CHAIN','DEPTH_ZERO_SELF_SIGNED_CERT','UNABLE_TO_VERIFY_LEAF_SIGNATURE'].includes(code)){kind='SMTP_TLS';hint='The email server TLS connection failed. Check the SMTP hostname, port and encryption settings.';}
 else if(['ETIMEDOUT','ECONNECTION','ESOCKET','EDNS','ENOTFOUND','EAI_AGAIN','ECONNREFUSED','ECONNRESET','EHOSTUNREACH','ENETUNREACH'].includes(code)){kind='SMTP_NETWORK';hint='The email server is unreachable or the connection timed out. Check the SMTP hostname, port and hosting firewall.';}
 else if(command.startsWith('MAIL FROM')){kind='SMTP_SENDER';hint='The email server rejected the sending address. Use the authenticated mailbox or an authorized sender.';}
 else if(code==='SMTP_RECIPIENT'||code==='EENVELOPE'||command.startsWith('RCPT')){kind='SMTP_RECIPIENT';hint='The email server did not accept the recipient. Check the configured Help Desk mailbox.';}
 else if(code==='EMESSAGE'||responseCode){kind='SMTP_REJECTED';hint='The email service rejected the message. Check the provider sending limits and mail logs.';}
 return {kind,hint,...(responseCode?{responseCode}:{})};
}
