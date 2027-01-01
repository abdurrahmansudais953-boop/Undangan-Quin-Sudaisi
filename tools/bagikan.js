// buat gambar pratinjau tautan (WhatsApp dll.): node tools/bagikan.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});await p.goto('http://localhost:8123/');await p.waitForTimeout(600);await p.click('#buka');await p.waitForTimeout(9000);
await p.addStyleTag({content:'#suara,#gulir{display:none!important}'});await p.screenshot({path:__dirname+'/../site/img/bagikan.jpg',type:'jpeg',quality:84});await b.close()})()
