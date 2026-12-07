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

test('admin session is signed, role-bound and expires',()=>{
 const previous=process.env.SESSION_SECRET;
 process.env.SESSION_SECRET='test-only-session-signing-secret-32-bytes-minimum';
 try{
  const token=auth.createSession();
  const req={headers:{cookie:'__Host-dana_admin='+token}};
  const session=auth.verifySession(req);
  assert.equal(session.role,'admin');
  assert.ok(session.exp>session.iat);
  assert.equal(auth.verifySession({headers:{cookie:'__Host-dana_admin='+token+'tampered'}}),null);
  assert.equal(auth.verifySession({headers:{}}),null);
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
