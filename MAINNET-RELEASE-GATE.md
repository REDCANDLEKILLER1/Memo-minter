# Mainnet release candidate — not yet approved for real wallet secrets

Base: 3dfeb46cca7899a876679f8c6d2e61d7bf0b6388. User requests Mainnet media mint with existing XRPMan Wallet JSON `{seed,address}`. This branch stages the importer, Mainnet endpoint, network-tagged receipts, bounded signing and reserve checks, plus corrected Batch fee estimate. No real wallet data is used in fixtures.

MAINNET_ENABLED remains false. Do not import a production seed into preview. No platform fee.

Before enabling: independently audit all signing paths, SDK/dependency versions and security advisories, server identity, reserve and fee calculations, transaction and inner-hash reconciliation, approval concurrency, foreground pause, receipt persistence and NFT readback. Verify CI and end-to-end test with disposable keys on Testnet. Review remaining UI wording and verify Android browser. Check issue #2 and actual live Batch fee observations. Only after acceptance, deliberate release and a separately approved small Mainnet canary. Production main unchanged.

Reference: https://xrpl.org/docs/concepts/transactions/transaction-cost (two base fees plus inner fees for single-account Batch). The fee estimate is not a guarantee under changing load.

## Follow-up review (Nov 30)
Hardened response hash binding, outer/inner hash reconciliation, network identity, fresh reserve data, cross-tab lock, checkpoint replacement, resume verification and stale asynchronous balance results. Mainnet is now visible as a disabled choice. CI must be checked on the new head. Independent audit and actual disposable-key ledger upload/readback are still outstanding; no Mainnet signing permitted. No wallet secrets used. Official references: https://xrpl.org/docs/references/protocol/transactions/types/batch and https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/server-info-methods/server_info .

## Browser canary
Added a PR-scoped disposable Testnet integration job exercising the actual UI: generated wallet, 2-chunk image Batch, bounded approval, NFT mint, gallery reconstruction and validated NFT ownership. No wallet seed is logged or uploaded as an artifact. Failure is a release blocker; test result must be checked, not assumed. This job does not enable Mainnet.
