// enam potret untai melati tiap 0,35 detik, mode gerak-minim, dan kelancaran gambar
const {chromium}=require('playwright'),out=process.argv[2];
(async()=>{const b=await chromium.launch();await Promise.all([(async()=>{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/');await p.waitForTimeout(600);await p.click('#buka');await p.waitForTimeout(8500);
 for(let i=0;i<6;i++){await p.screenshot({path:`${out}/a${i}.png`,clip:{x:0,y:0,width:150,height:290}});await p.waitForTimeout(350)}
 await p.screenshot({path:out+'/r0.png'});
 const ke=async(q,t)=>{await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),q*844);await p.waitForTimeout(t)};
 await ke(2.65+.75,600);await p.screenshot({path:out+'/r1.png'});
 await ke(0,2500);await ke(.9,300);console.log('pintu menutup lagi saat kembali:',await p.evaluate(()=>document.querySelector('.dalam').style.visibility));
 })(),(async()=>{const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/');await p.click('#buka');await p.waitForTimeout(900);await p.screenshot({path:out+'/r2.png'});
 await p.evaluate(()=>scrollTo(0,420));await p.waitForTimeout(500);await p.screenshot({path:out+'/r3.png'})})()]);await b.close()})()
