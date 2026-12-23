const fs=require('node:fs')
fs.mkdirSync('dist',{recursive:true})
for(const f of ['index.html','game.js','assets'])fs.cpSync(f,'dist/'+f,{recursive:true})
let html=fs.readFileSync('index.html','utf8')
html=html.replace(/\.\/assets\/[\w-]+\.woff2/g,f=>'data:font/woff2;base64,'+fs.readFileSync(f).toString('base64'))
html=html.replace('./assets/Skyride.mp3','data:audio/mpeg;base64,'+fs.readFileSync('assets/Skyride.mp3').toString('base64'))
html=html.replace('<script src="./game.js"></script>',()=>'<script>'+fs.readFileSync('game.js','utf8')+'</script>')
for(const f of fs.readdirSync('assets').filter(f=>f.endsWith('.txt')))html+='\n<!-- '+fs.readFileSync('assets/'+f,'utf8')+' -->'
fs.writeFileSync('Skybound.html',html)
