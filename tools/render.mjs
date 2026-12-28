import {chromium} from 'playwright';import fs from 'fs';
import {seed,reset,wrap} from './lib.mjs';import {cards,chars,back,scene} from './cards.mjs';
const only=process.argv.slice(2);fs.mkdirSync('raw',{recursive:true});
const jobs=cards.map(([n,f],i)=>['c'+String(i+1).padStart(2,'0'),f,420,660]).concat(Object.entries(chars).map(([k,f])=>['p-'+k,f,420,660]),[['back',back,420,660],['bg-tall',()=>scene(900,1600),900,1600],['bg-wide',()=>scene(1700,1000),1700,1000]]);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined});const pg=await b.newPage();let i=0;
for(const[k,f,W,H]of jobs){i++;if(only.length&&!only.includes(k))continue;reset();seed(i);let s;try{s=f()}catch(e){console.log(k,e.message);continue}
 const z=W>500?1:2;await pg.setViewportSize({width:W*z,height:H*z});await pg.setContent(`<body style="margin:0">${wrap(s,W,H).replace(`width="${W*2}" height="${H*2}"`,`width="${W*z}" height="${H*z}" style="display:block"`)}`);await pg.screenshot({path:`raw/${k}.png`})}
await b.close();
