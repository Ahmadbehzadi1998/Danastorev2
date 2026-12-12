'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const auth=require('../lib/admin-auth');

test('admin cookies are host-only, HttpOnly, Secure and SameSite Strict',()=>{
 const cookie=auth.cookieOptions('test-session',auth.MAX_AGE);
 assert.match(cookie,/^__Host-dana_admin=/);
 assert.match(cookie,/Path=\//);
 assert.match(cookie,/HttpOnly/);
 assert.match(cookie,/Secure/);
 assert.match(cookie,/SameSite=Strict/);
 assert.match(cookie,/Max-Age=28800/);
});

test('admin origin validation requires same HTTPS host',()=>{
 const req=(origin,host)=>({headers:{origin,host,'x-forwarded-host':host}});
 assert.equal(auth.originAllowed(req('https://dana-store.vercel.app','dana-store.vercel.app')),true);
 assert.equal(auth.originAllowed(req('http://dana-store.vercel.app','dana-store.vercel.app')),false);
 assert.equal(auth.originAllowed(req('https://evil.example','dana-store.vercel.app')),false);
 assert.equal(auth.originAllowed(req(undefined,'dana-store.vercel.app')),false);
});

test('admin session is signed, role-bound and expires',async()=>{
 const previous=process.env.SESSION_SECRET;
 process.env.SESSION_SECRET='test-only-session-signing-secret-32-bytes-minimum';
 try{
  const token=auth.createSession();
  const req={headers:{cookie:'__Host-dana_admin='+token}};
  const session=await auth.verifySession(req);
  assert.equal(session.role,'admin');
  assert.ok(session.exp>session.iat);
  assert.equal(await auth.verifySession({headers:{cookie:'__Host-dana_admin='+token+'tampered'}}),null);
  assert.equal(await auth.verifySession({headers:{}}),null);
 }finally{
  if(previous===undefined)delete process.env.SESSION_SECRET;else process.env.SESSION_SECRET=previous;
 }
});

test('missing production session secret is rejected',()=>{
 const previous=process.env.SESSION_SECRET;
 delete process.env.SESSION_SECRET;
 try{assert.throws(()=>auth.createSession(),/SESSION_SECRET/);}
 finally{if(previous!==undefined)process.env.SESSION_SECRET=previous;}
});

test('admin password verification refuses an invalid hash format',async()=>{
 const previous=process.env.ADMIN_PASSWORD_HASH;
 process.env.ADMIN_PASSWORD_HASH='plain-text-is-not-a-valid-hash';
 try{assert.equal(await auth.verifyPassword('not-a-real-password'),false);}
 finally{if(previous===undefined)delete process.env.ADMIN_PASSWORD_HASH;else process.env.ADMIN_PASSWORD_HASH=previous;}
});

test('admin rate limiter fails closed when only one Upstash credential is configured',async()=>{
 const previousUrl=process.env.UPSTASH_REDIS_REST_URL;
 const previousToken=process.env.UPSTASH_REDIS_REST_TOKEN;
 process.env.UPSTASH_REDIS_REST_URL='https://example.upstash.io';
 delete process.env.UPSTASH_REDIS_REST_TOKEN;
 try{
  const result=await auth.rateLimit({headers:{'x-forwarded-for':'203.0.113.10'}});
  assert.equal(result,'unavailable');
 }finally{
  if(previousUrl===undefined)delete process.env.UPSTASH_REDIS_REST_URL;else process.env.UPSTASH_REDIS_REST_URL=previousUrl;
  if(previousToken===undefined)delete process.env.UPSTASH_REDIS_REST_TOKEN;else process.env.UPSTASH_REDIS_REST_TOKEN=previousToken;
 }
});

test('AI rate limiter fails closed when only one Upstash credential is configured',async()=>{
 const previousUrl=process.env.UPSTASH_REDIS_REST_URL;
 const previousToken=process.env.UPSTASH_REDIS_REST_TOKEN;
 delete process.env.UPSTASH_REDIS_REST_URL;
 process.env.UPSTASH_REDIS_REST_TOKEN='test-token-not-a-real-secret';
 try{
  const {rateLimit}=require('../lib/ai-rate-limit');
  const result=await rateLimit({headers:{'x-forwarded-for':'203.0.113.11'}},'customer',20,300);
  assert.equal(result,'unavailable');
 }finally{
  if(previousUrl===undefined)delete process.env.UPSTASH_REDIS_REST_URL;else process.env.UPSTASH_REDIS_REST_URL=previousUrl;
  if(previousToken===undefined)delete process.env.UPSTASH_REDIS_REST_TOKEN;else process.env.UPSTASH_REDIS_REST_TOKEN=previousToken;
 }
});

test('admin rate limiter accepts Vercel Marketplace KV environment variables',async()=>{
 const previous={upUrl:process.env.UPSTASH_REDIS_REST_URL,upToken:process.env.UPSTASH_REDIS_REST_TOKEN,kvUrl:process.env.KV_REST_API_URL,kvToken:process.env.KV_REST_API_TOKEN,fetch:global.fetch};
 delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN;
 process.env.KV_REST_API_URL='https://example.upstash.io';
 process.env.KV_REST_API_TOKEN='test-token';
 global.fetch=async(url)=>({ok:true,json:async()=>[{result:1},{result:1}]});
 try{
  const result=await auth.rateLimit({headers:{'x-forwarded-for':'203.0.113.12'}});
  assert.equal(result,true);
 }finally{
  if(previous.upUrl===undefined)delete process.env.UPSTASH_REDIS_REST_URL;else process.env.UPSTASH_REDIS_REST_URL=previous.upUrl;
  if(previous.upToken===undefined)delete process.env.UPSTASH_REDIS_REST_TOKEN;else process.env.UPSTASH_REDIS_REST_TOKEN=previous.upToken;
  if(previous.kvUrl===undefined)delete process.env.KV_REST_API_URL;else process.env.KV_REST_API_URL=previous.kvUrl;
  if(previous.kvToken===undefined)delete process.env.KV_REST_API_TOKEN;else process.env.KV_REST_API_TOKEN=previous.kvToken;
  global.fetch=previous.fetch;
 }
});

test('AI rate limiter accepts Vercel Marketplace KV environment variables',async()=>{
 const previous={upUrl:process.env.UPSTASH_REDIS_REST_URL,upToken:process.env.UPSTASH_REDIS_REST_TOKEN,kvUrl:process.env.KV_REST_API_URL,kvToken:process.env.KV_REST_API_TOKEN,fetch:global.fetch};
 delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN;
 process.env.KV_REST_API_URL='https://example.upstash.io';
 process.env.KV_REST_API_TOKEN='test-token';
 global.fetch=async(url)=>({ok:true,json:async()=>[{result:1},{result:1}]});
 try{
  const {rateLimit}=require('../lib/ai-rate-limit');
  const result=await rateLimit({headers:{'x-forwarded-for':'203.0.113.13'}},'customer',20,300);
  assert.equal(result,true);
 }finally{
  if(previous.upUrl===undefined)delete process.env.UPSTASH_REDIS_REST_URL;else process.env.UPSTASH_REDIS_REST_URL=previous.upUrl;
  if(previous.upToken===undefined)delete process.env.UPSTASH_REDIS_REST_TOKEN;else process.env.UPSTASH_REDIS_REST_TOKEN=previous.upToken;
  if(previous.kvUrl===undefined)delete process.env.KV_REST_API_URL;else process.env.KV_REST_API_URL=previous.kvUrl;
  if(previous.kvToken===undefined)delete process.env.KV_REST_API_TOKEN;else process.env.KV_REST_API_TOKEN=previous.kvToken;
  global.fetch=previous.fetch;
 }
});

test('admin rate limiter falls back to per-instance throttling in production without Redis',async()=>{
 const previous={nodeEnv:process.env.NODE_ENV,upUrl:process.env.UPSTASH_REDIS_REST_URL,upToken:process.env.UPSTASH_REDIS_REST_TOKEN,kvUrl:process.env.KV_REST_API_URL,kvToken:process.env.KV_REST_API_TOKEN};
 process.env.NODE_ENV='production';
 delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN;
 delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN;
 try{assert.equal(await auth.rateLimit({headers:{'x-forwarded-for':'203.0.113.20'}}),true);}
 finally{
  for(const [key,value] of Object.entries({NODE_ENV:previous.nodeEnv,UPSTASH_REDIS_REST_URL:previous.upUrl,UPSTASH_REDIS_REST_TOKEN:previous.upToken,KV_REST_API_URL:previous.kvUrl,KV_REST_API_TOKEN:previous.kvToken})){if(value===undefined)delete process.env[key];else process.env[key]=value;}
 }
});

test('AI rate limiter fails closed in production when Redis is not configured',async()=>{
 const previous={nodeEnv:process.env.NODE_ENV,upUrl:process.env.UPSTASH_REDIS_REST_URL,upToken:process.env.UPSTASH_REDIS_REST_TOKEN,kvUrl:process.env.KV_REST_API_URL,kvToken:process.env.KV_REST_API_TOKEN};
 process.env.NODE_ENV='production';
 delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN;
 delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN;
 try{
  const {rateLimit}=require('../lib/ai-rate-limit');
  assert.equal(await rateLimit({headers:{'x-forwarded-for':'203.0.113.21'}},'customer',20,300),'unavailable');
 }finally{
  for(const [key,value] of Object.entries({NODE_ENV:previous.nodeEnv,UPSTASH_REDIS_REST_URL:previous.upUrl,UPSTASH_REDIS_REST_TOKEN:previous.upToken,KV_REST_API_URL:previous.kvUrl,KV_REST_API_TOKEN:previous.kvToken})){if(value===undefined)delete process.env[key];else process.env[key]=value;}
 }
});


test('AI Redis limiter keeps a fixed window and ignores spoofed left-most forwarded IPs', async () => {
 const previous={upUrl:process.env.UPSTASH_REDIS_REST_URL,upToken:process.env.UPSTASH_REDIS_REST_TOKEN,kvUrl:process.env.KV_REST_API_URL,kvToken:process.env.KV_REST_API_TOKEN,fetch:global.fetch};
 process.env.UPSTASH_REDIS_REST_URL='https://example.upstash.io';
 process.env.UPSTASH_REDIS_REST_TOKEN='test-token';
 delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN;
 const requests=[];
 let count=0;
 global.fetch=async(url,options)=>{
   requests.push(JSON.parse(options.body));
   count++;
   return {ok:true,json:async()=>[{result:count},{result:count===1?1:0}]};
 };
 try {
   const {rateLimit}=require('../lib/ai-rate-limit');
   assert.equal(await rateLimit({headers:{'x-forwarded-for':'198.51.100.10, 203.0.113.44'}},'customer',20,300),true);
   assert.equal(await rateLimit({headers:{'x-forwarded-for':'192.0.2.99, 203.0.113.44'}},'customer',20,300),true);
   assert.equal(requests[0][1][3],'NX');
   assert.equal(requests[0][0][1],requests[1][0][1]);
 } finally {
   for(const [key,value] of Object.entries({UPSTASH_REDIS_REST_URL:previous.upUrl,UPSTASH_REDIS_REST_TOKEN:previous.upToken,KV_REST_API_URL:previous.kvUrl,KV_REST_API_TOKEN:previous.kvToken})){if(value===undefined)delete process.env[key];else process.env[key]=value;}
   global.fetch=previous.fetch;
 }
});

test('admin Redis limiter uses expiry NX so repeated logins do not reset the window', async () => {
 const previous={upUrl:process.env.UPSTASH_REDIS_REST_URL,upToken:process.env.UPSTASH_REDIS_REST_TOKEN,kvUrl:process.env.KV_REST_API_URL,kvToken:process.env.KV_REST_API_TOKEN,fetch:global.fetch};
 process.env.UPSTASH_REDIS_REST_URL='https://example.upstash.io';
 process.env.UPSTASH_REDIS_REST_TOKEN='test-token';
 delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN;
 let count=0;
 let command;
 global.fetch=async(url,options)=>{
   command=JSON.parse(options.body);
   count++;
   return {ok:true,json:async()=>[{result:count},{result:count===1?1:0}]};
 };
 try {
   assert.equal(await auth.rateLimit({headers:{'x-real-ip':'203.0.113.55'}}),true);
   assert.equal(await auth.rateLimit({headers:{'x-real-ip':'203.0.113.55'}}),true);
   assert.equal(command[1][3],'NX');
 } finally {
   for(const [key,value] of Object.entries({UPSTASH_REDIS_REST_URL:previous.upUrl,UPSTASH_REDIS_REST_TOKEN:previous.upToken,KV_REST_API_URL:previous.kvUrl,KV_REST_API_TOKEN:previous.kvToken})){if(value===undefined)delete process.env[key];else process.env[key]=value;}
   global.fetch=previous.fetch;
 }
});

test('admin session verification works in production without Redis', async () => {
 const previous={secret:process.env.SESSION_SECRET,nodeEnv:process.env.NODE_ENV,upUrl:process.env.UPSTASH_REDIS_REST_URL,upToken:process.env.UPSTASH_REDIS_REST_TOKEN,kvUrl:process.env.KV_REST_API_URL,kvToken:process.env.KV_REST_API_TOKEN};
 process.env.SESSION_SECRET='test-only-session-signing-secret-32-bytes-minimum';
 process.env.NODE_ENV='production';
 delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN;
 delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN;
 try {
  const token=auth.createSession();
  const req={headers:{cookie:'__Host-dana_admin='+token}};
  assert.equal((await auth.verifySession(req)).role,'admin');
 } finally {
  for(const [key,value] of Object.entries({SESSION_SECRET:previous.secret,NODE_ENV:previous.nodeEnv,UPSTASH_REDIS_REST_URL:previous.upUrl,UPSTASH_REDIS_REST_TOKEN:previous.upToken,KV_REST_API_URL:previous.kvUrl,KV_REST_API_TOKEN:previous.kvToken})) {
   if(value===undefined) delete process.env[key]; else process.env[key]=value;
  }
 }
});

test('admin logout clears the browser session without claiming server-side revocation', async () => {
 const previous={secret:process.env.SESSION_SECRET,nodeEnv:process.env.NODE_ENV,upUrl:process.env.UPSTASH_REDIS_REST_URL,upToken:process.env.UPSTASH_REDIS_REST_TOKEN,kvUrl:process.env.KV_REST_API_URL,kvToken:process.env.KV_REST_API_TOKEN};
 process.env.SESSION_SECRET='test-only-session-signing-secret-32-bytes-minimum';
 process.env.NODE_ENV='production';
 delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN;
 delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN;
 try {
  const token=auth.createSession();
  const req={headers:{cookie:'__Host-dana_admin='+token}};
  assert.deepEqual(await auth.revokeSession(req),{ok:true,revoked:false});
  // Stateless tokens cannot be invalidated server-side; expiry remains the boundary.
  assert.equal((await auth.verifySession(req)).role,'admin');
 } finally {
  for(const [key,value] of Object.entries({SESSION_SECRET:previous.secret,NODE_ENV:previous.nodeEnv,UPSTASH_REDIS_REST_URL:previous.upUrl,UPSTASH_REDIS_REST_TOKEN:previous.upToken,KV_REST_API_URL:previous.kvUrl,KV_REST_API_TOKEN:previous.kvToken})) {
   if(value===undefined) delete process.env[key]; else process.env[key]=value;
  }
 }
});
