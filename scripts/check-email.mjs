// Run on the deployed backend (or a machine with the same settings and network).
// Verification connects and authenticates; --send sends one real test email.
import {randomUUID} from 'node:crypto';
import {createHelpDeskMailer} from '../src/mail.mjs';
import {smtpSettings,helpDeskRecipient,validateHelpDeskRecipient,smtpFailure} from '../src/smtp-settings.mjs';
try{
 const settings=smtpSettings(process.env);
 const to=validateHelpDeskRecipient(helpDeskRecipient(process.env));
 console.log(`SMTP: ${settings.options.host}:${settings.options.port} (${settings.options.secure?'implicit TLS':'STARTTLS'})`);
 console.log(`Sender: ${settings.from.address}\nHelp Desk recipient: ${to}`);
 const mailer=createHelpDeskMailer();
 await mailer.verify();console.log('SMTP connection, TLS and authentication: OK');
 if(process.argv.includes('--send')){
  const reference=`JAG-MAIL-TEST-${randomUUID()}`;
  await mailer({to,subject:`[JAG Help Desk] Delivery test — ${reference}`,text:`This is a diagnostic test from the JAG backend.\nReference: ${reference}\nTime: ${new Date().toISOString()}\nIf you receive this, the email path worked.`});
  console.log(`SMTP accepted test email: ${reference}\nCheck the destination Inbox, Spam/Junk, and any bounce notices in the sending mailbox. SMTP acceptance does not guarantee inbox delivery.`);
 }else console.log('To send a real test email, run npm run check:email -- --send');
}catch(error){
 const failure=smtpFailure(error);
 // Local config errors contain only fixed setting names, never credentials.
 console.error(`${failure.kind}${failure.responseCode?' (SMTP '+failure.responseCode+')':''}: ${error?.code==='SMTP_CONFIG'?error.message:failure.hint}`);
 process.exitCode=1;
}
