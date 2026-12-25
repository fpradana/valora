# VALORA UI 2.8 — Local DEV

Open CMD in this directory. Use synthetic data only.

```
npm.cmd install
npm.cmd run seed:rich
npm.cmd run dev
```

Run `seed:rich` only on a fresh empty sandbox. If retaining previous synthetic data, back it up and copy `.valora` before starting; skip seed. Open http://127.0.0.1:3000. For appearance use Pengaturan → Tampilan (Admin), or Pusat bantuan → Tampilan (other roles).

See `docs/UI28_DASHBOARD_DETAIL.md` for testing, scope, preview and known limitations. No need to deploy to Google Cloud.
