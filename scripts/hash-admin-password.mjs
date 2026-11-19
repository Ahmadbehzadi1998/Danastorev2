import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { stdin, stdout } from "node:process";
import readline from "node:readline";
const scrypt=promisify(scryptCallback);
const rl=readline.createInterface({input:stdin,output:stdout});
const password=await new Promise(resolve=>rl.question("New admin password (minimum 14 characters): ",resolve));
rl.close();
if(password.length<14){console.error("Password must be at least 14 characters.");process.exit(1);}
const salt=randomBytes(16);
const hash=await scrypt(password,salt,64,{N:16384,r:8,p:1,maxmem:64*1024*1024});
console.log("ADMIN_PASSWORD_HASH=scrypt$"+salt.toString("hex")+"$"+hash.toString("hex"));
