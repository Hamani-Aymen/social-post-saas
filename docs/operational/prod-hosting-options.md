# Prod hosting options — full catalog (Dellali)

> **What this is:** a **hosting options catalog** + **fit criteria** (decision matrix).  
> Goal: list **all practical avenues** — local DZ, foreign VPS, free tiers, PaaS, serverless, tunnels, friend/home lab — so nothing is “hidden.”  
> **Not** a commitment to use everything. Rows marked **Compromise** mean: possible if we change code/ops and accept trade-offs (owner decides per case).  
> Ticket when un-parking: [SPS-67](https://hamaniaymen123.atlassian.net/browse/SPS-67).  
> Related: [`wave-0-parking.md`](./wave-0-parking.md) · [`ci-cd-architecture.md`](./ci-cd-architecture.md)

**Last expanded:** 2026-07-27 (owner asked for exhaustive options: DigitalOcean, Algerian VPS, free/compromise paths).

---

## Fit labels

| Label          | Meaning                                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Fit**        | Works with Nest + Prisma Postgres + Meta webhook (raw body) with little or no rewrite                                       |
| **Compromise** | Possible if we adapt (Docker, cold-start tolerance, split webhook handler, different DB ADR, etc.) — **owner must approve** |
| **Poor / No**  | Wrong product shape for the API; only for static legal pages or non-API use                                                 |
| **Parked**     | Valid later; not starting now (current path = laptop + ngrok)                                                               |

Prices and free tiers change — re-check vendor sites before paying.

---

## Hard vs soft conditions (what we optimize for)

| #   | Condition                   | Default              | Can we compromise?                                          |
| --- | --------------------------- | -------------------- | ----------------------------------------------------------- |
| 1   | Long-lived **Node/Nest**    | Hard                 | Compromise: rewrite to serverless handlers (big effort)     |
| 2   | **PostgreSQL** (Prisma)     | Hard                 | Compromise: only with new ADR (e.g. Firestore) — not casual |
| 3   | Public **HTTPS** for Meta   | Hard for Live/SPS-31 | Soft until then (ngrok OK)                                  |
| 4   | **Raw body** for HMAC       | Hard                 | Compromise: fragile on some proxies — must verify           |
| 5   | Fast webhook **200**        | Hard                 | Compromise: queue ack pattern (Phase 3+)                    |
| 6   | Pay / free from **Algeria** | Practical hard       | DZ local VPS (DZD) or friend/free tiers                     |
| 7   | Cheap / free while learning | Soft                 | Owner preference                                            |
| 8   | SSH / PM2-friendly          | Soft                 | PaaS without SSH OK if deploys/logs work                    |

---

## A — Local / zero cloud (dev & demos)

| Option                                                 | Fit                        | Notes                                                        |
| ------------------------------------------------------ | -------------------------- | ------------------------------------------------------------ |
| **Dev PC + `npm run start:dev`**                       | Fit (dev only)             | No public Meta URL                                           |
| **Dev PC + static ngrok**                              | **Fit — current**          | SPS-17 path; park SPS-67                                     |
| **Cloudflare Tunnel / Tailscale Funnel / localtunnel** | Fit / Compromise           | Alternatives to ngrok; same “laptop must stay on” limit      |
| **Home NAS / mini-PC at home (Algeria)**               | Fit if public IP or tunnel | Power/ISP CGNAT often blocks inbound; may need tunnel anyway |
| **Office always-on PC**                                | Fit if allowed             | Same as home lab                                             |
| **Android emulator only**                              | N/A                        | Client only — not API host                                   |

---

## B — Free / freemium foreign cloud (compute)

| Option                                                            | Fit              | Notes                                                                                                                               |
| ----------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Oracle Always Free** (AMD micro ×2 and/or Ampere A1)            | **Fit**          | Best free VM if card + capacity work. [oracle.com/cloud/free](https://www.oracle.com/cloud/free/). No virtual/prepaid cards per FAQ |
| **Google Cloud free trial / Always Free e2-micro** (some regions) | Fit / Compromise | Card; quotas; e2-micro is tiny; Cloud Run separate                                                                                  |
| **AWS Free Tier** (12‑month / always free scraps)                 | Fit / Compromise | Steep; card; easy to overspend                                                                                                      |
| **Azure Free / Student**                                          | Fit / Compromise | Card or student eligibility                                                                                                         |
| **IBM Cloud / Oracle trial $300**                                 | Temporary Fit    | Trial ends → convert or migrate                                                                                                     |
| **Oracle HeatWave / Autonomous DB free**                          | DB only          | Not a Nest host; SPS-30 prefers Neon/Supabase anyway                                                                                |

---

## C — Paid foreign VPS / cloud VMs (classic Nest path)

Internet → Nginx → Nest → managed Postgres. **Fit** if SSH + Ubuntu (or similar).

| Option                                | Fit        | Notes                                                                                  |
| ------------------------------------- | ---------- | -------------------------------------------------------------------------------------- |
| **DigitalOcean Droplet**              | **Fit**    | You asked — fully valid. Droplets + optional App Platform. Needs foreign card/Payoneer |
| **DigitalOcean App Platform**         | Compromise | PaaS-like; less SSH; check raw-body                                                    |
| **Hetzner Cloud**                     | **Fit**    | Cheap EU; preferred paid in earlier plans                                              |
| **Contabo**                           | **Fit**    | Often cheaper; heavier UX                                                              |
| **Linode / Akamai**                   | **Fit**    | Same class as DO                                                                       |
| **Vultr**                             | **Fit**    | Same class                                                                             |
| **OVHcloud** (VPS / Public Cloud)     | **Fit**    | EU; sometimes easier EU cards                                                          |
| **Scaleway**                          | **Fit**    | EU                                                                                     |
| **AWS EC2 / Lightsail**               | **Fit**    | Lightsail simpler than raw EC2                                                         |
| **GCP Compute Engine**                | **Fit**    | Full VM                                                                                |
| **Azure VM**                          | **Fit**    | Full VM                                                                                |
| **Netcup / Hetzner Robot / other EU** | **Fit**    | Same idea                                                                              |
| **Friend’s VPS (any country)**        | **Fit**    | Document owner, SSH, 80/443 (SPS-67)                                                   |

---

## D — Algerian / Maghreb VPS & datacenters (pay in DZD)

**Why these matter:** pay locally, data in DZ (Law 18-07 / comfort), no foreign card. **Still Fit** for Nest if you get root Ubuntu/Debian + public IP + later HTTPS.

| Provider (examples — verify current offers)                             | Fit                    | Notes                                                          |
| ----------------------------------------------------------------------- | ---------------------- | -------------------------------------------------------------- |
| **ICOSNET** VPS ([icosnet.com.dz](https://icosnet.com.dz/en/vps-en/))   | **Fit**                | Data in Algeria (Algiers/Oran stated); VMware VPS; DZD pricing |
| **Octenium** VPS ([octenium.com](https://octenium.com/en/serveur-vps))  | **Fit**                | Algeria-located plans; DZD; check root/SSH on plan             |
| **IWAA Cloud** ([iwaa.dz](https://www.iwaa.dz/en/vps-servers/))         | **Fit**                | DZ VPS from ~thousands DZD/mo — verify specs                   |
| **Hostarts** ([hostarts.dz](https://www.hostarts.dz/vps-linux-algerie)) | **Fit**                | DC Alger; KVM; Ubuntu/Debian/Alma                              |
| **Algérie Télécom / other ISP enterprise**                              | Fit if offered         | Often B2B paperwork                                            |
| **CERIST / research / university cloud**                                | Compromise             | Eligibility-limited                                            |
| **Other DZ “hébergement mutualisé” (cPanel PHP)**                       | **Poor / No** for Nest | Shared PHP ≠ Node process — unless they sell a real VPS SKU    |

When comparing DZ vs Hetzner: DZ wins on **payment + residency**; foreign often wins on **price/performance**. Owner picks.

---

## E — PaaS / containers (less SSH)

| Option                            | Fit        | Notes                                             |
| --------------------------------- | ---------- | ------------------------------------------------- |
| **Railway**                       | Compromise | Nest OK; card; free tier unreliable               |
| **Render**                        | Compromise | Web service + Postgres add-on                     |
| **Fly.io**                        | Compromise | Machines; good for containers                     |
| **Heroku**                        | Compromise | Paid; classic                                     |
| **Dokku / CapRover on any VPS**   | Fit        | Self-PaaS on DO/Hetzner/DZ VPS                    |
| **Coolify / Portainer**           | Fit        | Same idea                                         |
| **Kubernetes (GKE/EKS/AKS/DOKS)** | Overkill   | Never for W0 — learning roadmap forbids early K8s |

---

## F — Serverless / “Firebase world” (compromise territory)

| Option                                   | Fit                         | Notes                                                   |
| ---------------------------------------- | --------------------------- | ------------------------------------------------------- |
| **Firebase Hosting**                     | **Poor / No** (API)         | Static only — OK for legal pages (we use GitHub Pages)  |
| **Cloud Functions / Firebase Functions** | Compromise                  | Would need **major** Nest split or thin webhook proxy   |
| **Firebase App Hosting**                 | Poor                        | Aimed at web frameworks, not our Nest+Flutter split     |
| **Firestore as primary DB**              | Compromise / No without ADR | Breaks current Prisma model                             |
| **Google Cloud Run**                     | Compromise                  | Nest in Docker; cold starts; Meta latency risk          |
| **AWS Lambda + API Gateway**             | Compromise                  | Same serverless rewrite cost                            |
| **Azure Functions**                      | Compromise                  | Same                                                    |
| **Cloudflare Workers**                   | Poor for full Nest          | Tiny runtime; maybe edge proxy only                     |
| **Supabase Edge Functions**              | Compromise                  | Pair with Supabase Postgres (SPS-30-ish); not full Nest |

**Compromise idea (owner may approve later):** tiny always-on or Functions **webhook ack** → queue → Nest worker. That is Phase 3+ shape — document before building.

---

## G — Static / CDN only (not the API)

| Option                                         | Use for Dellali                             |
| ---------------------------------------------- | ------------------------------------------- |
| **GitHub Pages**                               | Privacy / ToS / data-deletion (**current**) |
| **Cloudflare Pages / Netlify / Vercel static** | Same as legal pages only                    |
| **Firebase Hosting**                           | Same — static only                          |

---

## H — Tunnels & “fake prod” URLs

| Option                          | Fit        | Limit                 |
| ------------------------------- | ---------- | --------------------- |
| **ngrok** (static domain)       | Fit now    | Laptop on             |
| **Cloudflare Tunnel**           | Fit        | Laptop/VPS origin     |
| **localtunnel / serveo / bore** | Compromise | Reliability varies    |
| **Tailscale Funnel**            | Compromise | Account/network setup |

---

## I — Database hosts (API host ≠ DB host)

SPS-30 prefers managed Postgres **not** on the Nest VPS.

| Option                              | Fit for Prisma        |
| ----------------------------------- | --------------------- | ----------------------- |
| **Neon**                            | Fit                   |
| **Supabase** (Postgres)             | Fit                   |
| **Railway / Render Postgres**       | Fit                   |
| **DigitalOcean Managed Postgres**   | Fit                   |
| **Oracle Autonomous (Always Free)** | Compromise            | Different ops; possible |
| **Self-managed Postgres on VPS**    | Fit but avoided day 0 |
| **Firestore / Mongo Atlas only**    | No without ADR        |

---

## Recommended exploration order (when you un-park — not a ban list)

1. Keep **ngrok** until you truly need owned HTTPS.
2. **Oracle Always Free** (full capacity/card exploration).
3. **DZ VPS** (ICOSNET / Octenium / Hostarts / IWAA / …) if you want DZD + local data.
4. **DigitalOcean / Hetzner / Contabo / OVH / Vultr / Linode** if foreign card works.
5. **Friend VPS** or home lab.
6. **PaaS** (Railway/Render/Fly) if you hate SSH.
7. **Serverless / Firebase Functions / Cloud Run** only if you explicitly accept **Compromise** + ADR.

Anything missing from this list → **add a row** in a PR; do not assume it was rejected.

---

## Owner policy (2026-07-27)

- **Explore all options** before locking.
- **Compromise** is allowed if a free/cheap path is worth the code/ops cost — decide case-by-case, document in ADR or SPS-67 comments.
- **Default stack** remains Nest + Postgres + HTTPS reverse proxy until an ADR says otherwise.
- **SPS-67 stays parked** until near prod or real need for owned HTTPS.
