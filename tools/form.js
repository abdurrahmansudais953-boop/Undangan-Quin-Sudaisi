// periksa bagian konfirmasi
const {chromium}=require('playwright'),out=process.argv[2];
(async()=>{const b=await chromium.launch();await Promise.all([[360,740],[390,844],[1280,800]].map(async([w,h])=>{
 const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8123/?to=Keluarga%20Bapak%20Ahmad');await p.click('#buka');await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelectorAll('img').forEach(i=>i.loading='eager'));
 if(w==390)await p.fill('#pesan','Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.');
 if(w==360){await p.check('#hadir-tidak');console.log('jumlah tampil',await p.isVisible('#blok-jumlah'));await p.click('#rsvp button')}else await p.check('#jumlah-2');
 await p.waitForTimeout(600);await p.addStyleTag({content:'#suara{display:none!important}'});
 await p.locator('#hadir').screenshot({path:`${out}/f${w}.png`});
 console.log(w,await p.evaluate(()=>document.documentElement.scrollWidth),await p.textContent('#status'),'|',await p.textContent('#mundur'),'|',await p.evaluate(()=>{const t=document.querySelector('#kalender .h');return document.querySelectorAll('#kalender th')[t.cellIndex].textContent}),JSON.stringify(await p.evaluate(()=>Object.fromEntries(new FormData(document.querySelector('#rsvp'))))))
}));await b.close()})()
