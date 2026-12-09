const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const B=path.resolve(__dirname,'..');let count=0;
for(const dir of ['runtime','runtime/adapters'])for(const name of fs.readdirSync(path.join(B,dir)).filter(x=>x.endsWith('.js'))){new vm.Script(fs.readFileSync(path.join(B,dir,name),'utf8'),{filename:name});count++;}
const routes=JSON.parse(fs.readFileSync(path.join(B,'runtime/manifest.json'),'utf8'));
if(routes.length!==29||routes.filter(x=>x.pilotEnabled).length!==3)throw Error('Manifest inventory mismatch');
console.log(JSON.stringify({syntaxFiles:count,manifestRoutes:29,enabledPilotRoutes:3}));
