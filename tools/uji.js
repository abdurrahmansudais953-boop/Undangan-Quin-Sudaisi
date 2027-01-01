const {chromium}=require('playwright'),out=process.argv[2];
(async()=>{const b=await chromium.launch();
const buat=async(o,q='')=>{const p=await b.newPage(o);p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/'+q);await p.waitForTimeout(700);return p};
await Promise.all([(async()=>{const p=await buat({viewport:{width:360,height:640}});await p.screenshot({path:out+'/k0.png'});await p.click('#buka');await p.waitForTimeout(7500);await p.screenshot({path:out+'/k1.png'});
 await p.evaluate(()=>{const e=document.querySelector('#acara');scrollTo({top:e.offsetTop+e.offsetHeight-640,behavior:'instant'})});await p.waitForTimeout(500);await p.screenshot({path:out+'/k2.png'});
 await p.click('#rsvp button');console.log(await p.textContent('#status'));await p.fill('#nama','Budi');await p.check('#hadir-tidak');console.log('jumlah tampil',await p.isVisible('#blok-jumlah'));await p.click('#rsvp button');console.log(await p.textContent('#status'));
 await p.click('#suara');console.log('musik',await p.getAttribute('#suara','aria-pressed'));
 const f=await p.evaluate(()=>{scrollTo({top:0,behavior:'instant'});return new Promise(r=>{let n=0,t=performance.now();(function g(){n++;performance.now()-t<2000?requestAnimationFrame(g):r(n/2)})()})});console.log('fps',f)})(),
(async()=>{const p=await buat({viewport:{width:390,height:844},reducedMotion:'reduce'});await p.click('#buka');await p.waitForTimeout(600);await p.screenshot({path:out+'/k3.png'})})(),
(async()=>{const p=await buat({viewport:{width:820,height:1180}});await p.screenshot({path:out+'/k4.png'});await p.click('#buka');await p.waitForTimeout(7500);await p.screenshot({path:out+'/k5.png'})})()]);
await b.close()})()
