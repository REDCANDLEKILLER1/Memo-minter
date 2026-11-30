import * as xrpl from "xrpl";

// Release gate: keep false until independent signing, fee, reserve and live-ledger tests pass.
export const MAINNET_ENABLED = false;
export function parseWalletBackup(raw, network, {mainnetEnabled=MAINNET_ENABLED}={}) {
  let data;
  try { data=JSON.parse(raw); } catch { throw new Error("Invalid wallet JSON"); }
  if(!data || typeof data!=="object" || Array.isArray(data)) throw new Error("Invalid wallet JSON");
  const seed=data.seed ?? data.familySeed ?? data.wallet?.seed;
  if(typeof seed!=="string" || !/^s[1-9A-HJ-NP-Za-km-z]{15,60}$/.test(seed))
    throw new Error("Wallet JSON must contain a valid XRPL family seed");
  if(network==="mainnet") {
    if(!mainnetEnabled) throw new Error("Mainnet wallet import is locked pending release audit");
    if(data.format==="XRPMan-Disposable-Test-Wallet" || (data.network!==undefined && data.network!=="mainnet"))
      throw new Error("Test wallet cannot be imported on Mainnet");
    if(typeof data.address!=="string" || !xrpl.isValidClassicAddress(data.address))
      throw new Error("Mainnet JSON requires a valid classic address");
  } else if(!["testnet","devnet"].includes(network) || data.format!=="XRPMan-Disposable-Test-Wallet" || data.version!==1 || data.network!==network) {
    throw new Error("Only matching XRPMan disposable test wallet backups are accepted on test networks");
  }
  let wallet;
  try { wallet=xrpl.Wallet.fromSeed(seed); } catch { throw new Error("Invalid XRPL family seed"); }
  if(data.address!==undefined && data.address!==wallet.address) throw new Error("Wallet backup address does not match seed");
  return wallet;
}
