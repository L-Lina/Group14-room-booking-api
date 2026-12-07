const fs=require('node:fs');const path=require('node:path');const request=require('supertest');
const evidence=path.join(__dirname,'evidence');const run=fs.readdirSync(evidence).find(x=>x.startsWith('mutation-enhanced-'));const report=JSON.parse(fs.readFileSync(path.join(evidence,run,'mutation.json'),'utf8'));
const folder=path.join(__dirname,'diagnostic_copy');fs.mkdirSync(folder,{recursive:true});
const input={roomId:'room1',startTime:'2026-12-01T09:00:00Z',endTime:'2026-12-01T10:00:00Z'};
function replace(source,m){const lines=source.split('\n');const pos=p=>lines.slice(0,p.line-1).reduce((s,t)=>s+t.length+1,0)+p.column-1;return source.slice(0,pos(m.location.start))+m.replacement+source.slice(pos(m.location.end));}
(async()=>{const results=[];for(const [file,data] of Object.entries(report.files)){for(const m of data.mutants.filter(x=>x.status==='Timeout')){
for(const [name,d] of Object.entries(report.files))fs.writeFileSync(path.join(folder,name),name===file?replace(d.source,m):d.source);
for(const name of Object.keys(report.files))delete require.cache[require.resolve(path.join(folder,name))];
const {createApp}=require(path.join(folder,'app.js'));const app=createApp();let route='/bookings',method='get',body;
if(['39','152','204','220'].includes(m.id)){method='post';body=input;}
if(['155','172','175','200'].includes(m.id)){await request(app).post('/bookings').set('X-User-Id','user1').send(input).timeout({deadline:1000});route=['175','200'].includes(m.id)?'/bookings/b1/cancel':'/bookings/b1';method=['175','200'].includes(m.id)?'post':'get';}
if(m.id==='221')route='/missing';
if(m.id==='225'){method='post';body='{"roomId":';}
try{let pending=request(app)[method](route).set('X-User-Id','user1').timeout({response:500,deadline:1000});if(body!==undefined)pending=pending.set('Content-Type','application/json').send(typeof body==='string'?body:JSON.stringify(body));const response=await pending;results.push({id:m.id,file,method,route,status:response.status,responseTimeout:false});}
catch(e){results.push({id:m.id,file,method,route,error:e.code,message:e.message,responseTimeout:e.code==='ECONNABORTED'});}
}}
console.log(JSON.stringify(results,null,2));fs.writeFileSync(path.join(__dirname,'../deliverable_followup/evidence-analysis/linux-timeout-diagnostics.json'),JSON.stringify(results,null,2));})().catch(e=>{console.error(e);process.exitCode=1;});
