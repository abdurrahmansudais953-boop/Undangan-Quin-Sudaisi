// periksa ayunan melati, pintu, dan ruang dalam: node tools/pintu.js <keluaran>
const {chromium}=require('playwright'),out=process.argv[2];
(async()=>{const b=await chromium.launch();await Promise.all([['hp',390,844],['pc',1366,768]].map(async([n,w,h])=>{
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('requestfailed',r=>console.log('GAGAL',r.url()));
 await p.goto('http://localhost:8123/');await p.waitForTimeout(600);await p.click('#buka');await p.waitForTimeout(7600);
 let i=0;const foto=()=>p.screenshot({path:`${out}/${n}-p${i++}.png`});
 await foto();await p.waitForTimeout(1300);await foto();
 const ke=async(q,t)=>{await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),q*2.3*h);await p.waitForTimeout(t);await foto()};
 await ke(.25,300);await ke(.39,300);await ke(.45,700);await ke(.5,2200);await ke(.75,400);await ke(.9,400);await ke(1.05,500);
 await ke((2.65+.6)/2.3,500);
 for(const q of['#mempelai','#ayat','#acara']){await p.evaluate(q=>document.querySelector(q).scrollIntoView({behavior:'instant'}),q);await p.waitForTimeout(700);await foto()}
 console.log(n,'lebar',await p.evaluate(()=>document.documentElement.scrollWidth));await p.close()}));await b.close()})()
