// All browser origins are permitted. Authentication remains bearer-token based.
export function applyCors(req,res){
 res.setHeader('Access-Control-Allow-Origin','*');
 res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS');
 const requested=req.headers['access-control-request-headers'];
 const headers=typeof requested==='string'?requested.split(',').map(x=>x.trim()).filter(x=>/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(x)):[];
 res.setHeader('Access-Control-Allow-Headers',[...new Set(['Content-Type','Authorization',...headers])].join(', '));
 res.setHeader('Access-Control-Expose-Headers','WWW-Authenticate');
 res.setHeader('Access-Control-Max-Age','600');
 res.setHeader('Vary','Access-Control-Request-Headers');
 if(req.method==='OPTIONS'){res.statusCode=204;res.end();return true;}
 return false;
}
