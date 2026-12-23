const $=id=>document.getElementById(id), canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const names=['Morning Meadow','Twin Pines','Windmill Ridge','Sunlit Quarry','Amber Cavern','Clockwork Bridge','Stormy Cliffs','Twilight Ruins','Citadel Ascent','The Sky Warden']
const tips=['Move and jump across the islands','Jump twice to grow a flower • Land on it once','Stomp the slimes • Ride the lifts','Dash across the wide gap','Pink caps bounce • Cracked islands fall','Touch the switch • Wait for blue beams','Wind pushes right • Avoid the saws','Gather both keys in low gravity','Light the switch and ride the wind','Stomp the crown three times']
// Height, feature and optional extra gap
const routes=[
'0 35 75 25 65 0',
'0 95 180 80s 155 45 0',
'0 60m 90e 155v 80 30e 0',
'0 80 45f 80c 65:170 135 40f 0',
'0 35b 195 130r 75r 40c 100b 240 130 0',
'0 50l 115k 45e 85c 120l 70m 40l 0',
'0 65a 110m 60a 120c 50v 120a 50e 0',
'0 100k 200f 85a 40c 165k 85l 180 0',
'0 55b 225r 120m 75k 50c 100l 145a 65f 50:140 100e 0',
'0']
let save={open:1,stars:[],best:[],mute:false}
// Keep existing progress, but never render unvalidated storage values.
try{
 const raw=JSON.parse(localStorage.skybloom)
 if(raw && typeof raw==='object'){
  if(Number.isInteger(raw.open)&&raw.open>=1&&raw.open<=names.length)save.open=raw.open
  save.mute=raw.mute===true
  save.musicOff=raw.musicOff===true
  for(let i=0;i<names.length;i++){
   const stars=raw.stars?.[i],best=raw.best?.[i]
   if(Number.isInteger(stars)&&stars>=0&&stars<=3)save.stars[i]=stars
   if(Number.isFinite(best)&&best>0)save.best[i]=best
  }
 }
}catch{}
function persist(){try{localStorage.skybloom=JSON.stringify(save)}catch{}}
const music=$('music')
let audio,started=false,notice='',noticeEnd=0,active=false
const total=()=>save.stars.reduce((n,v)=>n+(v||0),0)
const scarves=['#fc3852','#7552e7','#0fbba3','#ffbe19']
const scarf=()=>scarves[+(total()>=5)+(total()>=15)+(total()>=25)]
function updateMusic(){
 if(!music)return
 music.volume=mode=='play'?.6:.32
 if(!active||save.musicOff||document.hidden||mode=='paused')music.pause()
 else if(music.paused)music.play().catch(()=>{})
}
function announce(msg){notice=msg;noticeEnd=time+1.45}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame();updateMusic()})
function note(f,d=.13,g=.06){
 if(save.mute||!audio)return
 const o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime
 o.type='triangle';o.frequency.value=f;a.gain.value=g;a.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(a).connect(audio.destination);o.start();o.stop(t+d)
}
function unlock(){active=true;updateMusic();if(window.AudioContext){audio??=new AudioContext();audio.resume()}}
document.addEventListener('pointerdown',unlock)
let W,H,scale
function resize(){
 scale=Math.min(innerHeight/540,innerWidth/470)
 W=innerWidth/scale;H=innerHeight/scale
 const ratio=Math.min(devicePixelRatio,2)
 canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio
 c.setTransform(scale*ratio,0,0,scale*ratio,0,0)
}
onresize=resize;resize()
const panel=$('panel'),held=new Set()
let mode,L,tiles,hero,cam,time,life,gems,keys,needed,spawn,bloom,boss,shots,fx,end,buffer
function screen(state,title='',info='',buttons=[]){
 mode=state;held.clear();buffer=0;updateMusic();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
 panel.hidden=$('pause').hidden= false
 $('pad').hidden=state!='play';panel.hidden=state=='play';$('pause').hidden=state!='play'
 $('sound').hidden=!['home','paused'].includes(state);$('sound').textContent='Options'
 panel.className=state
 panel.innerHTML=state=='home'?'<h1>VELLUNORI</h1><p class="tag">✦ THE FLOWER TRAIL ✦</p>':state=='play'?'':'<h2>'+title+'</h2><p>'+info+'</p>'
 const row=document.createElement('div');panel.append(row)
 if(state=='map')row.className='grid'
 buttons.forEach(([label,action],i)=>{
 const b=document.createElement('button');b.innerHTML=label;b.disabled=!action;b.onclick=action
 if(!i&&state!='map')b.className='primary'
 ;(state=='map'&&i==10?panel:row).append(b)
 })
}
// One play per run selected from Home or Levels. Never block input on the network.
const plays=$('plays')
let countNextRun=false, lastTotal=-1
async function updatePlays(action='get'){
 if(location.protocol!=='https:')return
 plays.hidden=false
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),6500)
 try{
  const response=await fetch('https://countapi.mileshilliard.com/api/v1/'+action+'/vellunori_jasswindersingh_plays_01',
   {credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal})
  const data=await response.json()
  const n=response.status===404&&action==='get'&&data.error==='Key not found'?0:
   response.ok?Number(data.value):NaN
  if(Number.isSafeInteger(n)&&n>=0&&n>=lastTotal){
   lastTotal=n
   plays.textContent='Plays '+n.toLocaleString()
  }
 }catch{}finally{clearTimeout(timer)}
}
updatePlays()
setInterval(()=>{if(!document.hidden)updatePlays()},60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updatePlays()})
function chooseRun(i){countNextRun=true;start(i)}
function home(){screen('home','','',[[save.open==1?'▶  Play':'▶  Continue',()=>chooseRun(save.open-1)],['Levels',map]])}
function map(){screen('map','Sky islands',total()+' / 30 ★ • New scarf colors at 5, 15 and 25 stars',[
 ...names.map((n,i)=>[i>=save.open?(i+1)+' 🔒':(i+1)+'<small>'+n+'</small><small>'+'★'.repeat(save.stars[i]||0)+'☆'.repeat(3-(save.stars[i]||0))+'</small><small>'+(save.best[i]?save.best[i].toFixed(1)+'s':'Unplayed')+'</small>',i<save.open?()=>chooseRun(i):null]),['Back',home]])}
$('sound').onclick=()=>{
 const back=mode
 function settings(){
 screen('settings','Options',music?'Skyride - AI-generated music':'Sound and controls',[
 ...(music?[
 ['Music '+(save.musicOff?'off':'on'),()=>{save.musicOff=!save.musicOff;persist();settings()}]]:[]),
 ['Effects '+(save.mute?'off':'on'),()=>{save.mute=!save.mute;persist();settings();note(660)}],
 ['How to play',()=>screen('guide','How to play','Hold ◀ or ▶ to run. Tap ↑ to jump.<br>Jump again from level 2 to grow a flower.<br>Land on it and jump before it fades.<br>Dash from level 4. Stomp enemies from above.<span class="detail">Keyboard • A / D, Space, K, P, R</span>',[['Back',settings]])],
 ['Done',()=>{if(back=='paused'){mode='play';pauseGame()}else home()}]])
 }
 settings()
}
function pauseGame(){if(mode=='play')screen('paused',names[L],tips[L],[['Resume',()=>screen('play')],['Retry',()=>start(L)],['Levels',map]])}
$('pause').onclick=pauseGame;onblur=pauseGame
function start(i){
 started=false;noticeEnd=0;L=i;time=gems=keys=cam=0;life=3;shots=[];fx=[];boss=null
 let x=0
 tiles=routes[i].split(' ').map((s,j)=>{
 const [part,gap]=s.split(':');x+=Number(gap||0)
 const t={x,y:410-parseInt(part),base:x,w:j?148:220,type:part.replace(/\d/g,''),gem:j>0}
 t.origin=t.y
 x+=t.w+ (i?87:65);return t
 })
 if(i==9){tiles[0].w=850;boss={x:500,y:350,hp:3,next:2,inv:0}}
 end=tiles.at(-1).x+tiles.at(-1).w-42
 needed=tiles.filter(t=>t.type=='k').length
 spawn=tiles[0];reset();$('dash').hidden=i<3;screen('play');note(523)
}
function reset(){
 cam=max(0,min(end+70-W,spawn.x+56-W*.32))
 hero={x:spawn.x+56,y:spawn.y,v:0,u:0,face:1,floor:spawn,grace:.1,air:true,dash:0,cool:0,inv:1}
 bloom=null;shots=[];buffer=0
 for(const t of tiles)t.fall=0
}
function hit(){
 if(hero.inv>0&&hero.y<540)return
 note(98,.4);announce('Heart lost • Try again');if(--life<=0)screen('lost','Out of hearts',names[L],[['Try again',()=>start(L)],['Levels',map]])
 else reset()
}
function win(){
 const previous=total(),record=time<(save.best[L]||Infinity)
 const stars=1+(gems==tiles.length-1)+(time<target())
 save.open=Math.max(save.open,Math.min(10,L+2));save.stars[L]=Math.max(stars,save.stars[L]||0)
 save.best[L]=Math.min(time,save.best[L]||Infinity);persist();note(1046,.7)
 screen('won','★'.repeat(stars)+'☆'.repeat(3-stars),(L==9?'Sky restored!':names[L])+(record?' • Personal best!':'')+'<span class="detail">'+(L==9?'Warden defeated':gems+' / '+(tiles.length-1)+' gems')+'  •  '+time.toFixed(1)+'s / '+target().toFixed(1)+'s</span>'+([5,15,25].some(n=>previous<n&&total()>=n)?'New scarf color unlocked!':''),[[L==9?'Finish':'Next island',L==9?home:()=>start(L+1)],['Retry',()=>start(L)],['Levels',map]])
}
function target(){return L==9?18:tiles.length*1.8}
function press(k){
 if(mode!='play'||(k=='dash'&&L<3))return
 if(countNextRun){countNextRun=false;updatePlays('hit')}
 started=true;held.add(k)
 if(k=='jump')buffer=.13
 if(k=='dash'&&L>=3&&hero.cool<=0){hero.cool=1.2;hero.dash=.16;hero.v=0;note(180)}
}
for(const b of $('pad').children){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.id);b.classList.add('held')}
 b.onlostpointercapture=()=>{held.delete(b.id);b.classList.remove('held')}
}
const controls={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',ShiftLeft:'dash',KeyK:'dash'}
onkeydown=e=>{
 if(e.repeat||mode=='settings')return
 if(controls[e.code]){e.preventDefault();unlock();press(controls[e.code])}
 if(e.code=='KeyP')mode=='paused'?screen('play'):pauseGame()
 if(e.code=='KeyR'&&mode=='play')start(L)
}
onkeyup=e=>held.delete(controls[e.code])
const {sin,cos,abs,min,max}=Math
function burst(x,y,color){for(let i=0;i<10;i++)fx.push({x,y,color,u:cos(i*2.4)*85,v:sin(i*2.4)*85-50,t:.45})}
function step(d){
 const p=hero
 if(!started&&!held.size)return
 started=true;time+=d
 for(const a of fx){a.x+=a.u*d;a.y+=a.v*d;a.v+=300*d;a.t-=d}
 fx=fx.filter(a=>a.t>0)
 for(const t of tiles){
 const x=t.x,y=t.y
 if(t.type=='m')t.x=t.base+sin(time*2)*42
 if(t.type=='v')t.y=t.origin+sin(time*2)*50
 if(t.fall)t.fall+=d
 if(p.floor==t){p.x+=t.x-x;p.y+=t.y-y}
 }
 if(bloom&&time>bloom.until)bloom=null
 p.cool-=d;p.dash-=d;p.inv-=d;p.grace-=d
 const dir=+held.has('right')-held.has('left')
 if(dir&&p.dash<=0)p.face=dir
 p.u+=max(-1800*d,min(1800*d,dir*255-p.u))
 if(buffer>0&&(p.grace>0||L&&p.air)){
 if(p.floor===bloom&&bloom)bloom=null
 if(p.grace<=0){p.air=false;bloom={x:p.x-44,w:88,y:p.y,until:time+2};burst(p.x,p.y,'#ff98bd')}
 p.v=-535;p.floor=null;p.grace=buffer=p.dash=0;note(p.air?490:730)
 }
 buffer-=d
 const old=p.y
 p.x=max(12,min(end+26,p.x+d*(p.dash>0?p.face*780:p.u+((L==6||L==8)&&!p.floor?55+30*sin(time*3):0))))
 p.v+=p.dash>0?0:d*(L==7?790:1370);p.y+=p.v*d
 if(p.y<44){p.y=44;p.v=max(p.v,0)}
 p.floor=null
 for(const t of bloom?[...tiles,bloom]:tiles){
 if(t.fall>.68||p.x<t.x-10||p.x>t.x+t.w+10||p.v<0||old>t.y+2||p.y<t.y)continue
 p.y=t.y;p.v=0;p.floor=t;p.grace=.1
 if(t!=bloom)p.air=true
 if(t.type=='r'&&!t.fall)t.fall=.01
 if(t.type=='b'&&abs(p.x-t.x-74)<48){p.v=-835;p.floor=null;p.grace=0;note(880)}
 if(t.type=='c'&&spawn!==t){spawn=t;announce('Checkpoint saved');burst(t.x+74,t.y-45,'gold')}
 }
 if(p.y>540)return hit()
 for(const t of tiles){
 const x=t.x+t.w/2,y=t.y,k=t.type
 if(t.gem&&abs(p.x-x)<32&&abs(p.y-y+42)<46){t.gem=false;gems++;burst(x,y-58,'#70ffff');note(880+gems*35)}
 if(k=='k'&&!t.used&&abs(p.x-x)<39&&abs(p.y-y)<53){keys++;t.used=true;announce(keys===needed?'Portal open!':'Switch '+keys+' / '+needed);note(660)}
 if(k=='s'&&abs(p.x-x)<25&&abs(p.y-y)<15||k=='l'&&sin(time*3)>0&&abs(p.x-x)<16&&p.y>y-90&&p.y<=y+10||k=='a'&&Math.hypot(p.x-x,p.y-20-(y-65+55*sin(time*4)))<30)return hit()
 if((k=='e'||k=='f')&&!t.dead){
 t.ex=x+sin(time*2.5)*48;t.ey=y-(k=='e'?14:75+25*sin(time*3))
 if(abs(p.x-t.ex)<28&&abs(p.y-17-t.ey)<30){
 if(p.v>0&&p.y<t.ey+9){t.dead=true;p.v=-420;burst(t.ex,t.ey,'#fe92ae');note(360)}
 else return hit()
 }}
 }
 if(boss){
 const b=boss;b.x=450+270*sin(time*(1.45-.22*b.hp));b.inv-=d
 if(time>b.next){shots.push({x:b.x,y:386,u:Math.sign(p.x-b.x)*205});b.next=time+.8+b.hp*.38}
 if(b.inv<=0&&abs(p.x-b.x)<50&&p.y>315){
 if(p.v>0&&old<341){p.v=-510;p.air=true;b.inv=.85;burst(b.x,330,'gold');note(230);if(!--b.hp){boss=null;shots=[]}}
 else return hit()
 }
 for(const a of shots){a.x+=a.u*d;if(Math.hypot(p.x-a.x,p.y-18-a.y)<22)return hit()}
 }
 cam=max(0,min(end+70-W,p.x-W*.32))
 if(!boss&&keys==needed&&p.x>end-25&&abs(p.y-tiles.at(-1).y)<80)win()
}
const ink='#193458'
function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function box(x,y,w,h,col,r=5){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function poly(col,...a){c.fillStyle=col;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function label(s,x,y,size=20,col='white'){c.fillStyle=col;c.font=size+'px Sky, sans-serif';c.textAlign='center';c.fillText(s,x,y)}
function gem(x,y){
 poly('#13658a',x,y-17,x+13,y,x,y+17,x-13,y)
 poly('#04dedb',x,y-14,x+10,y,x,y+13,x-10,y)
 poly('#d2ffff',x,y-14,x,y,x-10,y)
 poly('#199cc5',x+10,y,x,y+13,x,y)
}
let clock=0,grass,leaf
function sky(i,scroll){
 const [top,low,hill,rim,g,l]=[
 ['#49b9ef','#fff3c4','#71b6be','#398999','#b6ee53','#48bb67'],
 ['#ee7981','#ffdf92','#ca7861','#894865','#ffd35a','#ec8055'],
 ['#534490','#ffaac4','#8869aa','#494685','#90fff3','#6692ed']][i<3?0:i<6?1:2]
 grass=g;leaf=l
 const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,top);grad.addColorStop(.78,low);c.fillStyle=grad;c.fillRect(0,0,W,H)
 oval(.8*W,.33*H,76,76,'#fffdda44');oval(.8*W,.33*H,55,55,'#fffad2')
 for(let j=0;j<15;j++){
 const x=((j*231-scroll*.14-clock*6)%(W+400)+W+400)%(W+400)-200,y=H*(.15+j*37%57/100)
 c.globalAlpha=.55;box(x,y,144,20,'white',12);oval(x+48,y,27,23,'white');oval(x+85,y,34,34,'white');c.globalAlpha=1
 }
 for(let j=0;j<2;j++){
 for(let k=-1;k<W/145+3;k++){
 const n=k+Math.floor(scroll*(.18+j*.15)/145),x=n*145-scroll*(.18+j*.15),y=H*(.63+j*.18+.13*sin(n*24+j))
 c.globalAlpha=.56
 box(x,y,174,H,j?rim:hill,80)
 for(let h=0;h<4;h++){
 const a=x+49+h*22,b=y+25-22*sin(h)
 if(i<3)poly(j?rim:hill,a-19,b+23,a,b-55,a+19,b+23)
 else if(i<6){
 box(a-18,b-56,37,95,j?rim:hill,8)
 box(a-22,b-55,45,10,j?rim:hill)
 }else{
 box(a-15,b-62,30,106,j?rim:hill)
 poly(j?rim:hill,a-21,b-60,a,b-119,a+21,b-60)
 box(a-3,b-49,6,21,'#ffe3a4')
 }
 }
 c.globalAlpha=1
 }}
 for(let j=0;j<26;j++)oval((j*137+clock*13)%(W+15),H*(.48+.45*sin(j*3.76+clock*.14)),2,2,'#fffac0')
}
function island(x,y,w){
 poly('#423652',x,y,x+w,y,x+w-15,y+54,x+w*.68,y+67,x+w*.53,y+105,x+w*.31,y+76,x+19,y+65)
 poly('#885267',x+6,y+10,x+w-6,y+10,x+w-21,y+46,x+w*.48,y+74,x+20,y+49)
 for(let j=12;j<w-8;j+=22){
 const h=19+sin(j)*10
 box(x+j-8,y+4,21,h+16,'#ae6b64',8)
 box(x+j-7,y,23,h,leaf,11)
 if(j%3==0){oval(x+j,y-5,3,7,leaf);oval(x+j+3,y-12,4,4,'#fff9db')}
 }
 box(x-3,y-3,w+6,17,leaf,8);box(x-3,y-4,w+6,9,grass)
}
function fox(x,y,s,face,run){
 c.save();c.translate(x,y);c.scale(face*s,s)
 const f='#ff7936',white='#fff5da',bob=sin(clock*(run?18:4))
 for(let j of [-1,1])box(j*7-5,-10+(run?j*bob*4:0),10,10,ink)
 c.translate(0,bob*1.6)
 poly(f,-6,-9,-28,-6,-40,-18,-38,-33,-27,-22,-9,-23)
 poly(white,-38,-33,-26,-21,-34,-22,-32,-14,-40,-18)
 oval(0,-17,13,14,f);oval(5,-15,7,9,white)
 poly(scarf(),0,-27,-34,-30+bob*5,-28,-24+bob*5,-36,-19+bob*5,0,-21)
 box(-14,-29,29,8,scarf());oval(10,-25,4,4,'gold')
 for(let j of [-1,1]){
 poly(f,j*18,-37,j*19,-64,j*3,-49)
 poly('#883951',j*15,-45,j*17,-57,j*9,-48)
 }
 oval(0,-41,20,15,f)
 poly(white,-21,-41,-5,-36,5,-36,21,-41,14,-30,2,-27,-13,-30)
 for(let j of [-6,12]){oval(j,-41,2.6,4,ink);oval(j+1,-42,1,1,'white')}
 oval(4,-35,3,2,ink);c.restore()
}
function draw(){
 const menu=['home','map','settings'].includes(mode)
 sky(menu?0:L,menu?0:cam)
 if(menu){
 const y=H*.82
 c.save();c.translate(W/2,y);c.scale(min(W/565,H/385),min(W/565,H/385))
 island(-120,0,240);fox(0,0,1.7,1,false)
 for(const j of [-1,1]){island(j*218-55,-38,110);gem(j*218,-85+sin(clock*3+j)*5)}
 c.restore();return
 }
 const offset=(H-540)*.53-(H<=545?24:0)
 c.save();c.translate(-cam,offset)
 for(const t of tiles){
 const {x,y,w,type:k}=t,a=x+w/2
 if(x>cam+W||x+w<cam||t.fall>.68)continue
 island(x,y,w)
 if(k=='r'&&t.fall)box(x,y,w*(1-t.fall/.68),6,'#ff534d')
 if(k=='r')label('ϟ ϟ ϟ',a,y+26,28,t.fall?'red':ink)
 if(k=='s')for(let j=-1;j<=1;j++)poly('#e13f62',a+j*15-9,y,a+j*15,y-24,a+j*15+9,y)
 if(k=='b')box(a-46,y-12,92,16,'#ff548d')
 if(k=='c'){box(a,y-78,5,78,ink);poly(t==spawn?'gold':'white',a,y-78,a+40,y-63,a,y-49)}
 if(k=='l'&&sin(time*3)<=0&&cos(time*3)>.55)label('!',a,y-100,24,'#eb3047')
 if(k=='l')box(a-5,y-90,10,90,sin(time*3)>0?'#ff234a':'#37ddff')
 if(k=='a'){const b=y-65+55*sin(time*4);for(let j=0;j<10;j++)oval(a+18*cos(j*.628+time*5),b+18*sin(j*.628+time*5),6,6,ink);oval(a,b,18,18,'#ff5064')}
 if(k=='k'){
 box(a-29,y-8,58,12,ink)
 box(a-23,y-(t.used?8:16),46,10,t.used?'#5ff3aa':'gold')
 label(t.used?'✓':'↓',a,y-23,23,ink)
 }
 if(!t.dead&&t.ex){
 oval(t.ex,t.ey,20,16,'#773993')
 if(k=='f')for(let j of [-1,1])poly(ink,t.ex,t.ey,t.ex+j*36,t.ey-16*sin(time*12),t.ex+j*20,t.ey+8)
 for(let j of [-6,6])oval(t.ex+j,t.ey,3,5,'white')
 }
 if(t.gem)gem(a,y-58+4*sin(time*4+x))
 }
 const ey=tiles.at(-1).y
 for(let j=3;j>=0;j--)oval(end,ey-38,23+j*4,38+j*4,[ink,'#fafad5',keys<needed||boss?'#fa4866':'#19ede4','#194a7177'][j])
 label(keys<needed||boss?'×':'➜',end,ey-30,25)
 if(bloom){
 box(bloom.x,bloom.y+19,44*(bloom.until-time),4,'white')
 for(let j=-2;j<=2;j++)oval(bloom.x+44+j*18,bloom.y+5,14,10,'#ff659f')
 oval(bloom.x+44,bloom.y,16,7,'gold')
 }
 if(boss){
 const {x,y,hp}=boss
 if(boss.next-time<.42)label('!',x,y-62,30,'#ffef79')
 box(x-48,y-28,96,84,ink,23);box(x-38,y-19,76,28,'#df4770')
 label('♥'.repeat(hp),x,y+2)
 poly('gold',x-30,y-26,x-35,y-50,x-12,y-37,x,y-55,x+12,y-37,x+35,y-50,x+30,y-26)
 }
 for(const a of shots)oval(a.x,a.y,12,12,'#ff483e')
 for(const a of fx)oval(a.x,a.y,a.t*9,a.t*9,a.color)
 if(hero.dash>0)box(hero.x-hero.face*95,hero.y-35,hero.face*95,22,'#ffefa999')
 if(hero.inv>0&&sin(time*24)<0)c.globalAlpha=.65;fox(hero.x,hero.y,.84,hero.face,abs(hero.u)>20)
 c.restore()
 box(12,14,338,42,ink,19);label('♥'.repeat(life),59,43,24,'#ff7587');gem(122,35);label(gems+'/'+(tiles.length-1),162,42)
 label('Lv '+(L+1),221,42);label(time.toFixed(1)+'s',299,42)
 const progress=min(1,max(0,(hero.x-56)/(end-56)))
 box(15,60,330,6,'#16325088')
 box(15,60,6+324*progress,6,scarf())
 if(!started||time<2||time<noticeEnd||keys<needed&&hero.x>end-100){
 const msg=time<noticeEnd?notice:time<2?tips[L]:'Switches '+keys+'/'+needed
 box(W/2-221,70,442,37,'#193458cf',18);label(msg,W/2,95,18)
 }
 if(!started){
 const y=H*.28
 box(W/2-185,y-28,370,63,ink,16)
 label(names[L],W/2,y,24,'#fff4b9')
 label((L==9?'Beat the Warden':'Collect all gems')+'  •  Finish in '+target().toFixed(1)+'s',W/2,y+23,16)
 }
 const dash=$('dash')
 dash.classList.toggle('ready',hero.cool<=0)
 dash.textContent=hero.cool>0?hero.cool.toFixed(1):'Dash'
 if(boss&&started&&time>2){
 box(W/2-95,112,190,27,ink)
 label('Warden   •   Phase '+(4-boss.hp)+'/3',W/2,132,17)
 }
 if(L===6||L===8)for(let i=0;i<12;i++){
 const x=(i*111+time*210)%W
 box(x,offset+152+i*23,35+12*sin(i),2,'#ffffff95')
 }
}
let last=0
function frame(ms){
 let d=min(.06,(ms-last)/1000);last=ms;clock+=d
 while(mode=='play'&&d>0){step(min(d,1/120));d-=1/120}
 draw();requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)
