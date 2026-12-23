const registrationURL = '__REGISTRATION_URL__'
let registered = false
function registerPlayer(level){
 const dialog = document.createElement('dialog')
 dialog.id='registration'
 document.body.append(dialog)
 dialog.innerHTML='<form><h2>Join the trail</h2><p role="status"></p><button type="button">Back</button></form>'
 const form=dialog.querySelector('form'), message=form.querySelector('p')
 const back=form.querySelector('button')
 back.onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 if(!registrationURL){
   message.textContent='Registration is opening soon. Please come back later.'
 }else{
   message.textContent='To play, enter your name and email. The game owner stores them in a private Google Sheet with the registration time and a submission ID.'
   back.insertAdjacentHTML('beforebegin','<label>Player name<input name="player" autocomplete="nickname" maxlength="80" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label><input name="website" hidden tabindex="-1"><label><input type="checkbox" required> I agree to this registration.</label><div role="alert"></div><button class="primary">Play</button>')
   const submit=form.querySelector('.primary'), error=form.querySelector('[role=alert]')
   let id=crypto.randomUUID()
   form.oninput=()=>{id=crypto.randomUUID();error.textContent=''}
   dialog.oncancel=e=>{if(submit.disabled)e.preventDefault()}
   form.onsubmit=async e=>{
     e.preventDefault()
     const name=form.elements.player.value.trim(), email=form.elements.email.value.trim()
     if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||[name,email].some(v=>/^[=+@-]/.test(v))){
       error.textContent='Check your name and email.';return
     }
     const body=JSON.stringify({name,email,id,website:form.elements.website.value,consent:true})
     for(const control of form.elements)control.disabled=true
     error.textContent='Saving…'
     const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000)
     try{
       const response=await fetch(registrationURL,{method:'POST',body,credentials:'omit',signal:controller.signal})
       const result=await response.json()
       if(!response.ok||result.ok!==true||result.id!==id)throw Error()
       registered=true
       dialog.close()
       start(level)
     }catch{
       error.textContent='Registration unconfirmed. Please try again.'
       for(const control of form.elements)control.disabled=false
     }finally{clearTimeout(timeout)}
   }
 }
 dialog.showModal()
}
