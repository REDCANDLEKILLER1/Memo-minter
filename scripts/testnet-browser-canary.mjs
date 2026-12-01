// Explicitly isolated Testnet-only browser integration; no real wallet or secrets supplied.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {chromium} from "playwright";
import * as xrpl from "xrpl";
const browser=await chromium.launch({headless:true});
let client;
try{
 const page=await browser.newPage({acceptDownloads:false});
 const allowed=new Set(["s.altnet.rippletest.net","faucet.altnet.rippletest.net","testnet.honeycluster.io","127.0.0.1"]);
 await page.route("**/*",route=>allowed.has(new URL(route.request().url()).hostname)?route.continue():route.abort());
 await page.routeWebSocket("**/*",ws=>{if(allowed.has(new URL(ws.url()).hostname))ws.connectToServer();else ws.close()});
 let approved=0;
 page.on("dialog",async d=>{
   if(d.type()==="confirm" && d.message().startsWith("Pay & Mint on XRPL TESTNET?") && d.message().includes("Platform charge: 0 XRP")){approved++;await d.accept()}
   else await d.dismiss()
 });
 await page.goto("http://127.0.0.1:4173");
 await page.locator("#homeStartMint").click();
 assert.equal(await page.locator("#network").inputValue(),"testnet");
 await page.locator("#connect").click();
 await page.waitForFunction(()=>document.querySelector("#walletState")?.textContent.includes("connected and funded"),null,{timeout:90000});
 const address=await page.locator("#walletAddr").textContent();
 assert.ok(xrpl.isValidClassicAddress(address));
 // Valid SVG fixture over 720 bytes forces a 2-inner Batch, then NFT mint.
 const bytes=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#00ff00"/><!--'+"x".repeat(850)+'--></svg>');
 const hash=createHash("sha256").update(bytes).digest("hex").toUpperCase();
 await page.locator("#flowNext").click();
 await page.locator("#sourceFile").setInputFiles({name:"canary.svg",mimeType:"image/svg+xml",buffer:bytes});
 await page.waitForFunction(()=>document.querySelector("#prepareStatus")?.textContent.includes("Prepared successfully"),null,{timeout:30000});
 await page.locator("#flowNext").click();
 await page.locator("#autoMint").click();
 await page.waitForFunction(()=>{const r=JSON.parse(localStorage.getItem("xrpman-memo-vault-test-archive-v1")||"null");return Boolean(r?.nftHash && !r.pending)},null,{timeout:150000});
 assert.equal(approved,1);
 const receipt=await page.evaluate(()=>JSON.parse(localStorage.getItem("xrpman-memo-vault-test-archive-v1")));
 assert.equal(receipt.manifest.network,"testnet");
 assert.equal(receipt.manifest.sha256,hash);
 assert.equal(receipt.confirmed.length,2);
 assert.equal(receipt.wallet,address);
 assert.match(receipt.nftHash,/^[A-F0-9]{64}$/i);
 await page.waitForFunction(()=>window.__xrpmanFlowCurrent?.()==="gallery",null,{timeout:30000});
 await page.getByRole("button",{name:"View Media from XRPL"}).first().click();
 await page.waitForFunction(()=>document.querySelector("#readStatus")?.textContent.startsWith("VERIFIED FROM XRPL"),null,{timeout:90000});
 client=new xrpl.Client("wss://s.altnet.rippletest.net:51233/");
 await client.connect();
 const {result}=await client.request({command:"account_nfts",account:address,ledger_index:"validated"});
 assert.ok(result.account_nfts.some(n=>n.URI?.toUpperCase()===Buffer.from("xrpman://v1/"+hash).toString("hex").toUpperCase()));
 console.log(JSON.stringify({network:"testnet",address,sha256:hash,mintTransaction:receipt.nftHash,chunkHashes:receipt.confirmed.map(c=>c.hash),galleryReadback:true}));
}finally{
 if(client?.isConnected())await client.disconnect();
 await browser.close();
}
