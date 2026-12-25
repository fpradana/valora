# VALORA BETA 0.1 — RC preparation (build 0.99.103)

**Synthetic closed beta only. This is not a deployed public URL, a production architecture or permission to use real customer records.** One dedicated host/VM and one active sandbox per extracted installation. JSON single-process storage is a temporary beta option; PostgreSQL remains supported and must pass standard and security QA. Do not run multiple gateway instances against the same data directory. Do not place private-beta, private-backups, certificates or secrets in a public directory or upload them.

## First validate locally
Use a fresh extraction and Node >=22.9; install dependencies and run both QA runners before external access. Build from the clean source (no `.env` or `.env.local`).

```powershell
npm.cmd install
npm.cmd pkg get version
.\RUN_PG_ALL_QA.cmd
.\RUN_SECURITY_PG_QA.cmd
npm.cmd run build
npm.cmd run beta:local -- create tester-001
npm.cmd run beta:web -- prepare tester-001 beta.example.test
```

`beta.example.test` is a placeholder, not a reachable URL. For local rehearsal use a hostname mapped to 127.0.0.1 and an operator-controlled certificate trusted by the test browser, with that DNS name in SAN. Do not disable TLS verification. For actual distribution obtain a DNS name under your control and a valid publicly trusted certificate + full chain and matching key. Provision the invite using the real hostname (fresh sandbox for a different host; do not overwrite an existing invitation). Store certificate and key outside the source tree with restricted permissions.

```powershell
npm.cmd run beta:web -- start tester-001 8443 3000 C:\private-tls\fullchain.pem C:\private-tls\key.pem loopback
```

Only after real Next.js browser acceptance, dependency/security review, and hosting firewall checks, an operator may run the equivalent command with `443` and explicit `public` on a dedicated machine. Public mode binds IPv4 0.0.0.0. Permit inbound HTTPS only; keep port 3000 private (the upstream binds 127.0.0.1). Do not port-forward the upstream or use `next dev` publicly. Run under an unprivileged service identity; on systems where binding 443 needs privileges use OS port mapping or an appropriately configured dedicated service, not a root application. Do not chain an unverified reverse proxy in front of this gateway. No automated TLS issuance, renewal, DNS, or deployment is implemented. Stop/restart before certificate expiry. Avoid shared hosts with untrusted local users. Do not expose the current candidate until all gates below pass.

Tester receives the HTTPS address, HTTP Basic invitation (`PRIVATE-WEB-INVITE.json`, username `tester`), and one app account from `PRIVATE-ACCOUNTS.json` through a secure channel. Never send whole private files to the tester or log their contents. Separate hostname/instance per tester group; never reuse the same origin for unrelated sandboxes, because cookies and browser storage are origin-scoped. App MFA enrollment remains available, not mandatory. A new sandbox/hostname is the current invitation rotation/reset mechanism. No centralized feedback collection yet; operator must review feedback in each sandbox.

## Acceptance gate (all pending unless noted)
- [x] Local unit gateway policy and JSON HTTP over verified local TLS smoke (not Next.js).
- [ ] Full standard PostgreSQL QA 868 + 249 + 7 + 44; dedicated security 16. Total 1,184.
- [ ] Production build and TypeScript. Hosted Next.js browser: initial invitation, login, assets/fonts, RSC navigation, reload/deep link, BNS/BNB draft, file downloads, LKU, feedback, MFA enrollment/recovery, idle expiry, logout. Inspect actual cookie flags, no direct upstream access, no unexpected redirects or missing assets.
- [ ] Trusted public cert, DNS, firewall, dependency/security review, host file permissions, backup and recovery rehearsal, isolated origins/data, invite delivery/withdrawal, operational logs without secrets. TLS gateway is not an enterprise WAF/DDoS service.
- [ ] Final SINTA workflow acceptance: 105 detailed-review steps from Alpha 2, alternative controls, token invoice formats and periodic resets, historical opening LKU balance, regulatory report format. Official regulator submission stays disabled. Beta users must only use synthetic data.
- [ ] Obtain tester feedback and explicit approval before distributing.

Offline backup: stop gateway/Next first, `npm.cmd run beta:local -- backup tester-001`. Reset via fresh ID, preserving old sandbox and feedback. Keep backup and encryption key together under separate secure custody. Test restore before external distribution. Stale launcher locks require investigation; never remove them automatically.

Optional smoke (requires OpenSSL in PATH): `npm.cmd run beta:web:smoke`. It starts the legacy HTTP API adapter only, an ephemeral TLS gateway and a synthetic JSON sandbox. It deletes generated accounts/certificate after execution; no secrets are printed. This does not prove production Next.js compatibility.

## Update build 0.99.117
Target lama di atas bersifat historis. Mode public sekarang wajib lolos `beta:release` gate. Gunakan `BETA_RC117_DISTRIBUTION.md` untuk prosedur terbaru, termasuk QA final dan template PRIVATE-RELEASE.json. Loopback tetap tersedia untuk rehearsal. Jangan menjalankan mode public sebelum gate dan acceptance aktual selesai.
