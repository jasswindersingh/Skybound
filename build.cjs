const fs = require('node:fs')
const { createHash } = require('node:crypto')
const read = path => fs.readFileSync(path,'utf8').replace(/\r\n?/g,'\n')
const encode = path => fs.readFileSync(path).toString('base64')
const script = read('game.js')
const hash = createHash('sha256').update(script).digest('base64')
let page = read('index.html')
  .replace("script-src 'self'", "script-src 'sha256-" + hash + "'")
  .replace('<script src="./game.js"></script>', () => '<script>'+script+'</script>')
  .replace(/\.\/assets\/[\w-]+\.woff2/g, path => 'data:font/woff2;base64,'+encode(path))
  .replace("font-src 'self' data:", "font-src data:")
for (const name of ['lilita-one','nunito']) {
  page += '\n<!-- '+read('assets/'+name+'-LICENSE.txt')+' -->'
}
const endpoint = process.env.VELLUNORI_SIGNUP_URL || ''
if(endpoint && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint))throw Error('Invalid Apps Script URL')
const gate = read('registration.js').replace('__REGISTRATION_URL__',endpoint)
const webScript = gate+'\n'+script
const webHash = createHash('sha256').update(webScript).digest('base64')
const release = page.replace(script,()=>webScript).replace(hash,webHash)
  .replace("default-src 'none';",endpoint?"default-src 'none'; connect-src https://script.google.com https://script.googleusercontent.com;":"default-src 'none';")
  .replace(/<audio id="music"[^>]*><\/audio>/,'')
  .replace("media-src 'self' data:", "media-src 'none'")
if (release.includes('<audio') || release.includes('./assets/')) throw Error('Unexpected external asset')
fs.mkdirSync('dist',{recursive:true})
const extras = fs.readdirSync('dist').filter(name => name !== 'index.html')
if (extras.length) throw Error('Move stale files outside dist before publishing: '+extras.join(', '))
fs.writeFileSync('dist/index.html',release)
const offline = page.replace('./assets/Skyride.mp3','data:audio/mpeg;base64,'+encode('assets/Skyride.mp3'))
fs.writeFileSync('Vellunori.html',offline)
// Refresh the old local entry point without changing its file-based save location.
if(fs.existsSync('Skybound.html')) fs.writeFileSync('Skybound.html',offline)
