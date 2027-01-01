// node tools/lihat.js <keluaran> : tangkapan layar untuk pemeriksaan
const {chromium}=require('playwright'),out=process.argv[2];
(async()=>{const b=await chromium.launch();
for(const [n,w,h] of [['hp',390,844],['pc',1366,768]]){
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('requestfailed',r=>console.log('GAGAL',r.url()));
 await p.goto('http://localhost:8123/?to=Keluarga%20Bapak%20Ahmad');await p.waitForTimeout(1500);
 await p.screenshot({path:`${out}/${n}-0.png`});await p.click('#buka');
 for(const [i,t] of [[1,1100],[2,700],[3,900],[4,6500]]){await p.waitForTimeout(t);await p.screenshot({path:`${out}/${n}-${i}.png`})}
 await p.evaluate(h=>scrollTo({top:h*.55,behavior:'instant'}),h);await p.waitForTimeout(400);await p.screenshot({path:`${out}/${n}-5.png`});
 let i=6;for(const q of ['#salam','#mempelai','#acara','#hadir','#tutup']){await p.evaluate(q=>document.querySelector(q).scrollIntoView({behavior:'instant'}),q);await p.waitForTimeout(q=='#tutup'?3800:500);await p.screenshot({path:`${out}/${n}-${i++}.png`})}
 console.log(n,'lebar gulir',await p.evaluate(()=>document.documentElement.scrollWidth),w);await p.close()}
await b.close()})()
