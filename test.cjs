const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(require('url').pathToFileURL(require('path').resolve('Vellunori.html')).href)
await p.waitForTimeout(350)
await p.screenshot({path:'preview.png'})
await p.tap('.primary',{timeout:2000})
await p.waitForFunction(()=>!music.paused&&music.currentTime>0,null,{timeout:4000})
await p.screenshot({path:'stage.png'})
await p.tap('#jump')
await p.waitForTimeout(130)
assert(await p.evaluate(()=>hero.y<400))
await p.setViewportSize({width:390,height:844})
await p.tap('#pause',{timeout:2000})
assert.equal(await p.evaluate(()=>mode),'paused')
assert(await p.evaluate(()=>music.paused))
await p.tap('#sound')
await p.tap('.primary')
await p.getByText('Done',{exact:true}).tap()
await p.tap('.primary')
assert(await p.evaluate(()=>music.paused&&save.musicOff))
await p.evaluate(()=>{save.musicOff=false;persist();map()})
await p.screenshot({path:'levels.png'})
console.log(await p.evaluate(()=>{
let results=[]
start(1)
press('jump')
for(let j=0;j<38;j++)step(1/120)
press('jump')
step(1/120)
if(!bloom||hero.air)throw Error('flower did not spawn')
for(let j=0;j<100;j++)step(1/120)
if(!bloom||hero.floor!==bloom)throw Error('missed flower')
press('jump');step(1/120)
if(bloom||hero.v>=0)throw Error('flower reuse')
start(3);press('right')
let checkpoint=tiles.find(t=>t.type==='c')
hero.x=checkpoint.x+50;hero.y=checkpoint.y;step(.006)
hero.y=560;step(.006)
if(hero.floor!==checkpoint||life!==2)throw Error('checkpoint')
press('dash');step(.006)
if(hero.cool<=1)throw Error('dash')

for(let i=0;i<10;i++){
 start(i);step(.01);if(time!==0)throw Error('early timer');press('right');draw()
 if(i==0){
 held.add('right')
 for(let j=0;j<900&&mode=='play';j++){
 if(hero.floor&&hero.floor.x+hero.floor.w-hero.x<61)press('jump')
 step(1/120)
 }
 results.push([mode,gems,life])
 }else{
 if(boss)for(let j=0;j<3;j++){boss.inv=0;hero.x=boss.x;hero.y=317;hero.v=100;step(.005)}
 keys=needed;hero.x=end;hero.y=410;step(.005)
 results.push(mode)
 }
}
if(save.open!=10||results[0][0]!='won'||results.slice(1).some(m=>m!='won'))throw Error(JSON.stringify(results))
return results
}))
await p.reload()
assert.equal(await p.evaluate(()=>save.open),10)
const release=require('url').pathToFileURL(require('path').resolve('dist/index.html')).href
const requests=[]
p.on('request',r=>{if(!r.url().startsWith('data:'))requests.push(r.url())})
await p.goto(release)
assert.equal(await p.title(),'Vellunori')
assert.equal(await p.locator('audio').count(),0)
await p.evaluate(()=>localStorage.skybloom=JSON.stringify({open:3,stars:[3,'invalid'],best:[4.5,'invalid']}))
await p.reload()
assert.deepEqual(await p.evaluate(()=>[save.open,total(),save.best[0]]),[3,3,4.5])
await p.tap('#sound',{timeout:3000})
assert.equal(await p.getByText(/^Music /).count(),0)
await p.getByText('Done',{exact:true}).tap()
await p.tap('.primary')
await p.waitForSelector('#registration[open]',{timeout:2500})
assert.equal(await p.evaluate(()=>mode),'home')
assert(requests.every(url=>url===release))
const fs=require('fs'),path=require('path')
const temp=fs.mkdtempSync(path.join(require('os').tmpdir(),'vellunori-'))
const endpoint='https://script.google.com/macros/s/mock/exec'
try{
 for(const f of ['game.js','build.cjs','index.html','registration.js','assets'])fs.cpSync(f,path.join(temp,f),{recursive:true})
 require('child_process').execFileSync(process.execPath,['build.cjs'],{cwd:temp,env:{...process.env,VELLUNORI_SIGNUP_URL:endpoint}})
 let count=0
 await p.route(endpoint,r=>{
   if(r.request().url()!==endpoint)return r.abort()
   const payload=JSON.parse(r.request().postData())
   return r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{ok:++count>1,id:payload.id}})
 })
 await p.goto(require('url').pathToFileURL(path.join(temp,'dist/index.html')).href)
 await p.tap('.primary')
 await p.fill('[name=player]','Test Player')
 await p.fill('[name=email]','player@example.com')
 await p.check('[type=checkbox]')
 await p.tap('#registration .primary')
 await p.getByText(/Registration unconfirmed/).waitFor({timeout:3000})
 assert.equal(await p.evaluate(()=>mode),'home')
 await p.tap('#registration .primary')
 await p.waitForFunction(()=>mode==='play',null,{timeout:3000})
 assert.equal(count,2)
}finally{fs.rmSync(temp,{recursive:true,force:true})}
assert.deepEqual(errors,[])
}finally{await b.close()}
})()
