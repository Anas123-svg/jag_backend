import {randomBytes,randomUUID,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {prepareTeamEmail,removeTeamMember} from './team-members.mjs';
const derive=promisify(scrypt), tempPassword='11223344', ttl=24*60*60*1000;
const fail=(message,httpStatus=400)=>Object.assign(new Error(message),{httpStatus});
const digest=x=>createHash('sha256').update(x).digest('hex');
const normal=x=>String(x??'').trim().toLowerCase();
const validEmail=x=>x.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
const validPassword=x=>typeof x==='string'&&x.length>0;
const safeEqual=(a,b)=>typeof a==='string'&&typeof b==='string'&&timingSafeEqual(Buffer.from(digest(a),'hex'),Buffer.from(digest(b),'hex'));
async function hashPassword(p){const salt=randomBytes(16).toString('hex');return `${salt}:${(await derive(p,salt,64)).toString('hex')}`;}
async function verify(p,hash){if(!validPassword(p)||!hash)return false;const [salt,key]=hash.split(':');return safeEqual((await derive(p,salt,64)).toString('hex'),key);}
const accounts=s=>s.authAccounts??=[];
// Old pending accounts retain their original temporary credential expiry.
const inviteExpiry=a=>a.temporaryPasswordExpires??a.activationExpires;
const inviteExpired=a=>a.pending&&(!Number.isFinite(inviteExpiry(a))||inviteExpiry(a)<=Date.now());
const member=(s,id)=>s.members.find(m=>m.userId?._id===id);
const active=m=>m?.isActive&&m.userId?.isActive&&!m.removedAt;
const role=m=>m.role==='client_member'?'inspector':m.role;
const profile=(s,m,a)=>({user:{...m.userId,jobTitle:a.jobTitle||'',mustChangePassword:!!a.pending},workspaces:[{...s.workspace,role:role(m)}],defaultWorkspaceSlug:'jag'});
const publicMember=m=>structuredClone(m);
function admin(s,actor){const m=member(s,actor.id);if(!active(m)||m.role!=='admin')throw fail('Administrator access required.',403);}
export function createAuth({store,sendInvite,loginUrl='http://localhost:3017',logger=console,production=false}){
 const attempts=new Map();
 const authScope={members:{}};
 const read=fn=>store.read(fn,authScope),mutate=fn=>store.mutate(fn,authScope);
 function throttle(key,limit=15){const now=Date.now();if(attempts.size>5000)for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);if(attempts.size>10000&&!attempts.has(key))throw fail('Too many attempts. Try again later.',429);const prev=attempts.get(key);const x=prev&&prev.until>now?prev:{count:0,until:now+15*60*1000};if(++x.count>limit)throw fail('Too many attempts. Try again in 15 minutes.',429);attempts.set(key,x);}
 async function bootstrap({email,password,name='JAG Administrator'}){
  if(await read(s=>(s.authAccounts||[]).some(a=>member(s,a.userId)?.role==='admin')))return;
  email=normal(email);
  if(!validEmail(email))throw Error('First startup: set JAG_ADMIN_EMAIL to a valid email address in the backend .env file.');
  if(typeof password!=='string'||password.length===0)throw Error('First startup: set a non-empty JAG_ADMIN_PASSWORD in the backend .env file.');
  if(password.length>128)throw Error('First startup: JAG_ADMIN_PASSWORD must not exceed 128 characters.');
  if(production&&(password.length<12||password===tempPassword||password==='replace-with-a-unique-strong-password'))throw Error('First production startup: use a unique administrator password of at least 12 characters.');
  if(password.length<8||password===tempPassword||password==='replace-with-a-unique-strong-password')logger.warn?.('JAG: administrator password is weak or predictable. Use a unique strong password before production.');
  const passwordHash=await hashPassword(password);
  await mutate(s=>{if(accounts(s).some(a=>member(s,a.userId)?.role==='admin'))return;const m=s.members.find(x=>x.userId?._id==='jag-demo-person')||s.members.find(x=>x.userId?.email?.toLowerCase()===email);if(s.members.some(x=>x!==m&&normal(x.userId?.email)===email))throw Error('Admin email already belongs to a different member.');const id=m?.userId._id||randomUUID();const u={_id:id,id,name,email,isActive:true,accountType:'staff'};if(m)Object.assign(m,{role:'admin',isActive:true,userId:u});else s.members.push({_id:randomUUID(),role:'admin',isActive:true,userId:u});accounts(s).push({userId:id,passwordHash,pending:false,sessions:[]});});
 }
 async function login(data,ip='unknown'){
  const email=normal(data?.email);throttle(`ip:${ip}`,100);throttle(`email:${email}`,15);
  const found=await read(s=>{const m=s.members.find(m=>!m.removedAt&&normal(m.userId?.email)===email);return {m,a:(s.authAccounts||[]).find(a=>a.userId===m?.userId?._id)};});
  const {m,a}=found;const verified=await verify(data?.password,a?.passwordHash||'00000000000000000000000000000000:'+ '0'.repeat(128));
  // The shared temporary password alone must never grant a setup session.
  const shared=a?.pending && data?.password===tempPassword;
  const linkValid=typeof data?.invitationToken==='string' && /^[a-f0-9]{64}$/.test(data.invitationToken)
    && safeEqual(digest(data.invitationToken),a?.invitationTokenHash);
  // An old setup link must not become a normal sign-in if the user keeps the same password.
  if(data?.invitationToken && (!a?.pending||!linkValid))
   throw fail('Check your email address and use your latest invitation link. If you already set your password, open JAG directly to sign in.',401);
  if(data?.password===tempPassword && (!active(m)||!verified||(shared && !linkValid)))
   throw fail('Open the latest link in your invitation email and use the invited address. If needed, ask your administrator to resend the invitation.',401);
  if(!active(m)||!a||!verified)throw fail('Invalid email or password.',401);
  if(inviteExpired(a))throw fail('Temporary password expired. Ask your administrator to resend the invitation.',401);
  const token=randomBytes(32).toString('hex');const tokenHash=digest(token);
  const result=await mutate(s=>{
   const current=accounts(s).find(x=>x.userId===a.userId),m=member(s,a.userId);
   if(!active(m)||!current||current.passwordHash!==a.passwordHash||current.pending!==a.pending||inviteExpired(current))
    throw fail('Account changed. Sign in again.',401);
   if(shared){
    // Consume the link in the same transaction as session creation, even for simultaneous requests.
    if(!safeEqual(current.invitationTokenHash,digest(data.invitationToken)))throw fail('Invitation already used or replaced.',401);
    delete current.invitationTokenHash;
   }
   if(current.pending)current.temporaryPasswordExpires=inviteExpiry(current);
   delete current.activationHash;
   delete current.activationExpires;
   const expires=current.pending?Math.min(Date.now()+ttl,inviteExpiry(current)):Date.now()+ttl;
   current.sessions=[...(current.sessions||[]).filter(x=>x.expires>Date.now()).slice(-9),{hash:tokenHash,expires}];
   return profile(s,m,current);
  });
  attempts.delete(`email:${email}`);return {token,profile:result};
 }
 async function authenticate(header){const match=/^Bearer ([a-f0-9]{64})$/.exec(header||'');if(!match)throw fail('Sign in required.',401);const tokenHash=digest(match[1]);return read(s=>{const a=(s.authAccounts||[]).find(a=>a.sessions?.some(x=>x.hash===tokenHash&&x.expires>Date.now()));const m=member(s,a?.userId);if(!a||!active(m))throw fail('Session expired or access suspended. Sign in again.',401);return {id:a.userId,role:role(m),pending:a.pending,tokenHash,profile:profile(s,m,a)};});}
 function currentAccount(s,actor){
  const a=accounts(s).find(item=>item.userId===actor.id);
  const m=member(s,actor.id);
  if(!active(m)||!a?.sessions?.some(x=>x.hash===actor.tokenHash&&x.expires>Date.now()))
   throw fail('Account changed. Sign in again.',401);
  return {a,m};
 }
 async function updateProfile(actor,data){
  if(!data||typeof data.name!=='string'||(data.jobTitle!==undefined&&typeof data.jobTitle!=='string')||
    Object.keys(data).some(key=>!['name','jobTitle'].includes(key)))
   throw fail('Only your name and job title can be updated here.');
  const name=data.name.trim().replace(/\s+/g,' '),jobTitle=data.jobTitle?.trim().replace(/\s+/g,' ');
  if(!name||name.length>120)throw fail('Enter a name of up to 120 characters.');
  if(jobTitle?.length>80)throw fail('Use up to 80 characters for your job title.');
  return mutate(s=>{
   const {a,m}=currentAccount(s,actor);
   if(a.pending)throw fail('Finish setting up your password first.',403);
   m.userId.name=name;
   if(jobTitle!==undefined)a.jobTitle=jobTitle;
   return profile(s,m,a);
  });
 }
 async function changePassword(actor,data){
  if(!validPassword(data?.newPassword))throw fail('Enter a password.');
  const key='password:'+actor.id;
  throttle(key,10);
  const a=await read(s=>(s.authAccounts||[]).find(a=>a.userId===actor.id));
  if(!await verify(data?.currentPassword,a?.passwordHash))throw fail('Current password is incorrect.',400);
  const hash=await hashPassword(data.newPassword);
  await mutate(s=>{
   const {a:x,m}=currentAccount(s,actor);
   if(x.passwordHash!==a.passwordHash)throw fail('Account changed.',401);
   Object.assign(x,{passwordHash:hash,pending:false,sessions:[]});
   delete x.invitationTokenHash;delete x.activationHash;delete x.activationExpires;delete x.temporaryPasswordExpires;
   m.userId.onboardingPending=false;m.invitationStatus='activated';
  });
  attempts.delete(key);
  return {ok:true};
 }
 async function logout(actor){await mutate(s=>{const a=accounts(s).find(a=>a.userId===actor.id);if(a)a.sessions=a.sessions.filter(x=>x.hash!==actor.tokenHash);});return {ok:true};}
 async function invitation(actor, data, existingId){
  if(!loginUrl)throw fail('Set JAG_FRONTEND_URL before sending invitations.',503);
  if(!sendInvite)throw fail('SMTP is not configured. Contact your administrator.',503);
  const name=String(data?.name||'').trim(),email=normal(data?.email),r=data?.role||'inspector';
  if(!existingId&&(!name||name.length>120||!validEmail(email)||!['inspector','manager','viewer'].includes(r)))throw fail('Enter a valid name, email and role.');
  const invitationToken=randomBytes(32).toString('hex');
  const invitationUrl=new URL(loginUrl);
  invitationUrl.hash='/invite/'+invitationToken;
  const passwordHash=await hashPassword(tempPassword);
  const setup={passwordHash,pending:true,invitationTokenHash:digest(invitationToken),temporaryPasswordExpires:Date.now()+7*86400000,sessions:[]};
  const m=await mutate(s=>{
   admin(s,actor);
   let m;
   if(existingId){
    m=member(s,existingId);
    if(!active(m)||m.role==='admin')throw fail('Member not available for invitation.',404);
    const a=accounts(s).find(a=>a.userId===existingId);
    if(a&&!a.pending)throw fail('This account has already completed setup.',409);
    if(a){
     Object.assign(a,setup);
     delete a.activationHash;
     delete a.activationExpires;
    }else accounts(s).push({userId:existingId,...setup});
   }else{
    prepareTeamEmail(s,email);
    const id=randomUUID();
    m={_id:randomUUID(),role:r,isActive:true,userId:{_id:id,id,name,email,isActive:true,accountType:'staff'}};
    s.members.push(m);
    accounts(s).push({userId:id,...setup});
   }
   if(m.role==='client_member')m.role='inspector';
   m.userId.onboardingPending=true;
   m.invitationStatus='sending';
   return publicMember(m);
  });
  let sent=false;try{await sendInvite({name:m.userId.name,email:m.userId.email,password:tempPassword,loginUrl:invitationUrl.href});sent=true;}catch(e){logger.error('JAG invitation email failed:',e.code||'SMTP_ERROR');}
  await mutate(s=>{const current=member(s,m.userId._id);const a=accounts(s).find(a=>a.userId===m.userId._id);if(current&&a?.passwordHash===passwordHash&&a.pending){current.invitationStatus=sent?'sent':'failed';current.invitedAt=new Date().toISOString();}});
  return {data:{...m,invitationStatus:sent?'sent':'failed'},emailSent:sent,message:sent?'Invitation sent.':'Account saved, but email delivery failed. Use Resend invitation.'};
 }
 async function updateMember(actor,id,isActive,remove=false){
  return mutate(s=>{
   admin(s,actor);
   const m=member(s,id);
   if(!m || (m.removedAt && !remove))throw fail('Team member not found.',404);
   if(m.role==='admin')throw fail('Administrator accounts cannot be modified here.',403);
   if(remove){
    removeTeamMember(s,m);
    return {data:null};
   }
   m.isActive=isActive;
   const a=accounts(s).find(a=>a.userId===id);
   if(a)a.sessions=[];
   return {data:publicMember(m)};
  });
 }
 return {bootstrap,login,authenticate,updateProfile,changePassword,logout,invitation,updateMember};
}
