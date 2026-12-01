import test from "node:test";
import assert from "node:assert/strict";
import * as xrpl from "xrpl";
import {parseWalletBackup,MAINNET_ENABLED} from "../src/wallet-import.js";
const w=xrpl.Wallet.generate();
const json=JSON.stringify({seed:w.seed,address:w.address});
test("Mainnet default stays locked; authorized candidate derives exact address",()=>{
  assert.equal(MAINNET_ENABLED,false);
  assert.throws(()=>parseWalletBackup(json,"mainnet"),/locked/);
  assert.equal(parseWalletBackup(json,"mainnet",{mainnetEnabled:true}).address,w.address);
});
test("reject mismatched address, malformed JSON, missing address and test backup on Mainnet",()=>{
  const opts={mainnetEnabled:true};
  assert.throws(()=>parseWalletBackup(JSON.stringify({seed:w.seed,address:xrpl.Wallet.generate().address}),"mainnet",opts),/does not match/);
  assert.throws(()=>parseWalletBackup("{","mainnet",opts),/Invalid wallet JSON/);
  assert.throws(()=>parseWalletBackup(JSON.stringify({seed:w.seed}),"mainnet",opts),/requires/);
  assert.throws(()=>parseWalletBackup(JSON.stringify({seed:w.seed,address:w.address,format:"XRPMan-Disposable-Test-Wallet",version:1,network:"testnet"}),"mainnet",opts),/Test wallet/);
});
test("test network retains tagged backup gate",()=>{
  assert.throws(()=>parseWalletBackup(json,"testnet"),/disposable/);
  const backup=JSON.stringify({seed:w.seed,address:w.address,format:"XRPMan-Disposable-Test-Wallet",version:1,network:"testnet"});
  assert.equal(parseWalletBackup(backup,"testnet").address,w.address);
  assert.throws(()=>parseWalletBackup(backup,"devnet"),/matching/);
});
