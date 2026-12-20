const emailKey=value=>String(value??'').trim().toLowerCase();
const conflict=(message,httpStatus)=>Object.assign(new Error(message),{httpStatus});

// Keep the credit on saved reports without retaining an account or contact details.
// A new account at the same address must not inherit live assignments.
export function removedMemberChanges(member){
 const updatedAt=new Date().toISOString();
 return [
  ['projects','managerId',{managerId:null,updatedAt}],
  ['schedules','assignedTo',{assignedTo:null,updatedAt}],
  ['inspections','assignedTo',{assigneeSnapshot:{_id:member.userId._id,name:member.userId.name||''}}],
 ];
}

export function removeTeamMember(state,member){
 if(!member?.userId?._id)throw conflict('Team member not found.',404);
 if(member.role==='admin')throw conflict('Administrator accounts cannot be removed here.',403);
 const id=member.userId._id;
 state.members=state.members.filter(row=>row.userId?._id!==id);
 if(state.authAccounts)state.authAccounts=state.authAccounts.filter(account=>account.userId!==id);
 // Full workspace stores hold the records here. Scoped Mongo writes apply the
 // same changes directly to matching documents within the deletion transaction.
 for(const [collection,key,patch] of removedMemberChanges(member)){
  for(const row of state[collection]||[])if(row[key]===id)Object.assign(row,patch);
 }
}

export function prepareTeamEmail(state,email){
 const key=emailKey(email);
 const matches=state.members.filter(row=>emailKey(row.userId?.email)===key);
 if(matches.some(row=>!row.removedAt || row.role==='admin'))
  throw conflict('This email is already listed.',409);
 // Older versions only hid removed members. Clean up just the address being
 // invited, inside the same transaction that creates the new account.
 for(const removed of matches)removeTeamMember(state,removed);
}
