# Launch guide: putting the site live on pratul.dev

Written 11 December 2026 for Pratul (Windows + VS Code). Follow the parts in order: A → I.
Each step says where to click and what to type. Words in **bold** are buttons or menu names you'll see.

Before you start:
- Open the project in VS Code. "Terminal" below means VS Code's terminal (**Terminal → New Terminal**),
  already in the project folder (`F:\Pratul-site`).
- Keep a notes file open (outside the project) for passwords and recovery codes. Better: a password manager.
- Cloudflare's screens change from time to time. If a button has moved, search the dashboard (the search box
  at the top) for the name used here.

---

## A. Buy the domains (Cloudflare Registrar)

You'll buy two domains:
- **pratul.dev**: your website and your real email (hello@pratul.dev).
- **a .com for outreach** (for example a name like `pratul-studio.com`; pick your own): only for cold emails
  to people who haven't contacted you. Part E explains why.

1. Go to **dash.cloudflare.com** and sign up (use your Gmail). Confirm the email Cloudflare sends you.
2. Turn on two-factor sign-in now (Part F, step 4) before you put money or domains in the account.
3. In the left menu, open **Domain Registration → Register Domains**.
4. Search **pratul.dev**. If it's available, click **Purchase**.
   - Choose **1 year** (you can add years later) and leave **Auto-renew** ticked.
   - Fill in your contact details. Cloudflare hides them from the public WHOIS record for free.
   - Pay with a card. Cloudflare charges what the registry charges, no markup.
5. Repeat for your outreach **.com**.
6. Both domains now appear under **Websites** on the Cloudflare home page. Cloudflare already handles
   their DNS (the internet's address book), so there's nothing to "point" anywhere.

Good to know: `.dev` only works over HTTPS (browsers refuse plain http for every .dev site). Cloudflare
Pages gives you HTTPS automatically in Part B, so this is fine. It just means the site won't open until
Part B is finished.

---

## B. Publish the site with Cloudflare Pages

### B1. Connect GitHub
1. In Cloudflare, open **Workers & Pages** (left menu) → **Create** → the **Pages** tab →
   **Connect to Git** (sometimes **Import an existing Git repository**).
2. Click **Connect GitHub**. GitHub asks which repositories Cloudflare may see: choose
   **Only select repositories** → `workwithpratul-collab/pratul-site` → **Install & Authorize**.
3. Back in Cloudflare, pick `pratul-site` → **Begin setup**.

### B2. Build settings (type exactly this)
| Setting | Value |
|---|---|
| Project name | `pratul-site` (this gives you a test address, `pratul-site.pages.dev`) |
| Production branch | `main` |
| Framework preset | **None** |
| Build command | `node tools/build-dist.mjs` |
| Build output directory | `dist` |
| Root directory | leave empty |

4. Open **Environment variables (advanced)** → **Add variable**: name `NODE_VERSION`, value `22`.
   (The build script only needs Node itself; this just makes sure it's a recent one.)
5. Click **Save and Deploy**. Watch the log; it ends with
   `dist/: ... files ... _headers written`. It takes a minute or two.
6. Open `https://pratul-site.pages.dev`. Check: the film plays, the case study opens, the 404 shows for a
   made-up address (e.g. `/nope`), privacy.html opens.

From now on, **every push to `main` publishes the site automatically.**

### B3. Your domain
7. In the project, open **Custom domains** → **Set up a custom domain** → type `pratul.dev` → **Continue**
   → **Activate domain**. Because the domain is already on Cloudflare, it adds the DNS record for you.
8. Wait until the status says **Active** (usually a few minutes). HTTPS is switched on automatically;
   there's nothing to buy or install.
9. Open `https://pratul.dev`. The padlock in the address bar means HTTPS works.

### B4. www.pratul.dev → pratul.dev
People sometimes type `www.`. It should land on `pratul.dev`, keeping the rest of the address.

**Important change from the earlier plan:** the line in `_redirects` can't do this. Cloudflare Pages'
`_redirects` file only redirects paths *within* one address; Cloudflare's documentation lists
redirects from one domain to another as not supported there. So **leave `_redirects` as it is** (the line
stays commented out; it's harmless) and use a Redirect Rule instead:

10. In Cloudflare, open **pratul.dev** (from **Websites**) → **DNS → Records** → **Add record**:
    - Type `AAAA`, Name `www`, IPv6 address `100::`, Proxy status **Proxied** (orange cloud) → **Save**.
    - (`100::` is a "nowhere" address. That's fine: Cloudflare answers the visitor before it would ever
      be used, and the rule below sends them on.)
    - Do **not** also add `www.pratul.dev` as a custom domain in Pages. If you did, remove it there:
      Pages would grab www requests before the rule can redirect them.
11. Still in pratul.dev, open **Rules → Overview** (or **Rules → Redirect Rules**) → **Create rule**.
    If you see templates, choose **Redirect from WWW to root**. Otherwise fill in:
    - Rule name: `www to root`
    - **If incoming requests match → Custom filter expression**: Field `Hostname`, Operator `equals`,
      Value `www.pratul.dev`
    - **Then → URL redirect → Dynamic**, expression:
      `concat("https://pratul.dev", http.request.uri.path)`
    - Status code **301**, tick **Preserve query string** → **Deploy**.
12. Test: open `https://www.pratul.dev/privacy.html`. It should end up at `https://pratul.dev/privacy.html`.

---

## C. Tell the site its new address

The pages contain their own full address (for Google and for link previews on WhatsApp/LinkedIn). Right now
that's the GitHub Pages address. Change it in one go:

1. In the terminal:
   ```
   node tools/set-site-url.mjs https://pratul.dev/
   ```
   It prints `updated ...` for each page and `Done: N page(s) now use https://pratul.dev/`.
2. Look at the changes in VS Code's **Source Control** panel (the branch icon). Every change should be the
   old address becoming `https://pratul.dev/`.
3. Commit and push, in the terminal:
   ```
   git add -A
   git commit -m "Launch: the site's address is now https://pratul.dev/"
   git push
   ```
4. Cloudflare publishes it in a minute or two (Pages → your project → **Deployments** shows it).
5. Check a link preview: paste `https://pratul.dev` into a WhatsApp chat with yourself. It should show the
   site's picture and title. (Previews are cached, so a fresh one can take a while.)

`robots.txt`, `sitemap.xml` and the structured data already say `https://pratul.dev`.

---

## D. Send old GitHub Pages visitors to pratul.dev

The old address `https://workwithpratul-collab.github.io/pratul-site/` still shows the site from `main`.
GitHub Pages can't do real server redirects, so the standard way is a tiny page that forwards the visitor
(and tells Google the new address). You'll publish GitHub Pages from a separate small branch, so `main`
stays exactly as it is.

1. In the terminal, make a new empty branch with only the forwarding page:
   ```
   git switch --orphan gh-pages-redirect
   ```
   (Git hides main's files while you're on this branch; your own untracked folders, like references/ and
   dist/, stay on disk. Don't worry: you'll switch back in step 5 and nothing is lost. Only ever add the two
   files named below on this branch, never `git add -A`.)
2. In VS Code, create a file `redirect-index.html` in the project folder with this content:
   ```html
   <!DOCTYPE html>
   <html lang="en">
   <head>
     <meta charset="utf-8">
     <title>Moved to pratul.dev</title>
     <meta name="robots" content="noindex">
     <link rel="canonical" href="https://pratul.dev/">
     <meta http-equiv="refresh" content="0; url=https://pratul.dev/">
     <script>
       // Keep the page the visitor asked for: /pratul-site/privacy.html -> pratul.dev/privacy.html
       var path = location.pathname.replace(/^\/pratul-site/, '');
       location.replace('https://pratul.dev' + path + location.search + location.hash);
     </script>
   </head>
   <body><p>This site has moved to <a href="https://pratul.dev/">pratul.dev</a>.</p></body>
   </html>
   ```
3. Publish it as both `index.html` and `404.html` on this branch (the 404 copy catches every old deeper
   address, like the case studies):
   ```
   copy redirect-index.html index.html
   copy redirect-index.html 404.html
   git add index.html 404.html
   git commit -m "Forward the old GitHub Pages address to pratul.dev"
   git push -u origin gh-pages-redirect
   ```
   (`copy` works in VS Code's PowerShell terminal.)
4. On **github.com/workwithpratul-collab/pratul-site** → **Settings → Pages** → **Build and deployment** →
   Source **Deploy from a branch** → Branch **gh-pages-redirect**, folder **/ (root)** → **Save**.
5. Back to your normal work:
   ```
   git switch main
   del redirect-index.html
   ```
   (Switching back puts main's own index.html and 404.html back.) Then run `git status`: it should be clean apart from
   your usual untracked folders.
6. After a minute, open `https://workwithpratul-collab.github.io/pratul-site/privacy.html`. It should land on
   `https://pratul.dev/privacy.html`.

Want to turn the old address off completely instead, later? **Settings → Pages → Unpublish site**. The
forwarding page is kinder for a few months, because old links in messages keep working.

---

## E. Email

### E0. Choose one setup for pratul.dev (not both)
A domain can deliver its mail to only one place. Pick **one**:

| | Option 1: Cloudflare Email Routing | Option 2: Zoho Mail (free plan) |
|---|---|---|
| What you get | Mail to hello@pratul.dev arrives in your Gmail | A real mailbox for hello@pratul.dev (Zoho's website and app) |
| Sending as hello@pratul.dev | Possible from Gmail, but fiddly, and often lands in spam | Yes, properly signed |
| Cost | Free | Free plan (check it's offered when you sign up; Zoho changes plans by region) |
| Best if | You mostly receive, and reply from Gmail is fine | You want clients to see replies from hello@pratul.dev |

**My suggestion:** Option 2 (Zoho). Replies from hello@pratul.dev look professional and pass the
spam checks (SPF, DKIM and DMARC, explained below). If you want the quickest start, Option 1 takes five
minutes, and you can switch later (remove its records first).

What the record types mean, in plain words:
- **MX**: "mail for this domain goes to this server."
- **SPF** (a TXT record): "these servers are allowed to send mail as this domain."
- **DKIM** (a TXT record): a signature on each email, proving it really came from you and wasn't changed.
- **DMARC** (a TXT record at `_dmarc`): what receivers should do when SPF/DKIM fail, and where to send reports.
- A domain may have **only one SPF record**. If you ever need two services, merge them into one line.

### E1. Option 1: Cloudflare Email Routing (hello@pratul.dev → Gmail)
1. Cloudflare → **pratul.dev** → **Email → Email Routing** → **Get started**.
2. Create the address: custom address `hello`, action **Send to an email**, destination your Gmail.
3. Cloudflare emails your Gmail a confirmation link. Click it.
4. Cloudflare offers **Add records and enable**. Click it. It adds, by itself:
   - 3 **MX** records: `route1.mx.cloudflare.net`, `route2.mx.cloudflare.net`, `route3.mx.cloudflare.net`
   - an **SPF** TXT record on `pratul.dev`: `v=spf1 include:_spf.mx.cloudflare.net ~all`
   - a **DKIM** TXT record (named like `cf2024-1._domainkey`)
5. Add DMARC yourself: **DNS → Records → Add record**: Type `TXT`, Name `_dmarc`, Content
   `v=DMARC1; p=none; rua=mailto:hello@pratul.dev` → **Save**.
6. Test: from another email account, write to hello@pratul.dev. It should arrive in Gmail.

Replying *as* hello@pratul.dev from Gmail is possible (Gmail **Settings → Accounts → Send mail as**, using
`smtp.gmail.com`, port 587, your Gmail address and a Google **App password**), but those emails are signed by
Gmail, not pratul.dev, so strict receivers may file them as spam. That's the main reason I suggest Zoho.

### E2. Option 2: Zoho Mail free plan on pratul.dev
Do these **in this order**: each step needs the one before.

1. Go to **zoho.com/mail** → pricing → **Forever Free** plan → sign up with `pratul.dev` as your domain.
   (Accounts made in India usually live in Zoho's India data centre, so the server names end in `.in`.
   **Always copy the exact values Zoho shows you**; the ones below are examples for the India centre.)
2. **Prove you own the domain.** Zoho shows a TXT record like `zoho-verification=zb12345678.zmverify.zoho.in`.
   Cloudflare → pratul.dev → **DNS → Records → Add record**: Type `TXT`, Name `@`, Content: Zoho's value →
   Save. Back in Zoho, click **Verify**.
   (Zoho may offer to add records for you through Cloudflare. That's fine too: check afterwards that
   they match the list below.)
3. **Create the mailbox** `hello@pratul.dev` (the free plan allows a few users).
4. **MX records** (mail starts arriving at Zoho). Add three records, Type `MX`, Name `@`:
   | Mail server | Priority |
   |---|---|
   | `mx.zoho.in` | 10 |
   | `mx2.zoho.in` | 20 |
   | `mx3.zoho.in` | 50 |
   If Email Routing (Option 1) was ever on, turn it off first and delete its MX and SPF records.
5. **SPF**: Type `TXT`, Name `@`, Content `v=spf1 include:zohomail.in ~all`.
6. **DKIM**: in Zoho's admin console → **Domains → pratul.dev → Email configuration → DKIM** → **Add**,
   selector `zmail` → Zoho shows a long TXT value. In Cloudflare: Type `TXT`, Name `zmail._domainkey`, Content:
   Zoho's value → Save. In Zoho click **Verify**, then make sure DKIM is switched **on**.
7. **Wait an hour, then test**: send from hello@pratul.dev to your Gmail. In Gmail open the message →
   **⋮ → Show original**. You want `SPF: PASS` and `DKIM: PASS`.
8. **DMARC** (last, once SPF and DKIM pass): Type `TXT`, Name `_dmarc`, Content
   `v=DMARC1; p=none; rua=mailto:hello@pratul.dev`.
9. After 2–4 weeks with no surprises in the reports, make it stricter: edit the same record to
   `v=DMARC1; p=quarantine; rua=mailto:hello@pratul.dev`.
10. Get Zoho Mail on your phone (Zoho Mail app). The free plan doesn't include IMAP, so the Gmail app can't
    fetch it; that's what the paid Mail Lite plan adds.

Then put `hello@pratul.dev` into `content/contact.json` (Part I).

### E3. The outreach domain (.com) on Zoho Mail Lite
Cold outreach means emails to people who haven't asked to hear from you. **Never send it from pratul.dev:**
- Every inbox provider keeps a reputation score per sending domain. Cold emails get ignored, deleted or
  marked as spam more than normal emails, and that lowers the score.
- If pratul.dev's score drops, your *real* emails suffer too: replies to clients, form notifications,
  invoices can start landing in spam. A separate domain keeps that risk away from your main address.
- If the outreach domain ever gets a bad name, you can replace it. You can't replace pratul.dev.

Setup:
1. In Zoho, add the outreach domain to your organisation (**Admin console → Domains → Add domain**), and
   choose the paid **Mail Lite** plan for the mailboxes on it (for example `pratul@your-outreach.com`).
   [CONFIRM the plan and price on Zoho's site before paying.]
2. Add its records in Cloudflare (open the outreach domain, not pratul.dev), **in the same order as E2**:
   verification TXT → mailbox → 3 MX → SPF TXT → DKIM TXT (`zmail._domainkey`) → test → DMARC TXT
   (`v=DMARC1; p=none; rua=mailto:...` first, `p=quarantine` after a few weeks).
3. Make the outreach domain's website forward to pratul.dev, so anyone who checks it finds you: in
   Cloudflare (outreach domain) add an `AAAA` record `@` → `100::`, **Proxied**, and another for `www`; then
   **Rules → Redirect Rules → Create rule**: *All incoming requests* → **Static** URL `https://pratul.dev`,
   status **301** → Deploy.
4. **Warm up slowly:** for the first 2–3 weeks send only a handful a day, mostly to people likely to reply.
   Then grow gradually. Sudden volume from a new domain looks like spam.
5. Keep it honest: write to real business addresses, say who you are, and offer an easy way to say "no
   thanks" (and honour it). Rules differ by country (for example GDPR in Europe, CAN-SPAM in the US).
6. Put your **pratul.dev** address and site in the signature. Replies that turn into real projects can
   move to hello@pratul.dev.

---

## F. Keep the domain and accounts safe

### Domains (Cloudflare → Domain Registration → Manage Domains → each domain)
1. **Auto-renew: On.** (Default for Cloudflare Registrar; check it.) Also keep a valid card on the
   account (**Manage Account → Billing**), or the renewal fails. Losing pratul.dev would be the worst
   case.
2. **Transfer lock: On** (Cloudflare usually locks domains by default; make sure it says Locked). It stops
   anyone moving the domain to another registrar. New domains also can't be moved for 60 days anyway.
3. **DNSSEC: On.** Cloudflare → the domain → **DNS → Settings → DNSSEC → Enable**. With Cloudflare as
   registrar it finishes by itself (sometimes takes a few hours). It protects visitors from forged DNS
   answers. Do it for both domains.

### Two-factor sign-in (2FA) everywhere
4. Install an authenticator app on your phone (Google Authenticator, Microsoft Authenticator or 2FAS).
   Then turn on 2FA:
   - **Cloudflare:** profile icon → **My Profile → Authentication → Two-Factor Authentication**.
   - **GitHub:** profile picture → **Settings → Password and authentication → Enable two-factor
     authentication**.
   - **Zoho:** **accounts.zoho.in** (or .com) → **Security → Multi-Factor Authentication**.
   - **Gmail/Google:** **myaccount.google.com → Security → 2-Step Verification**.
5. Each one gives you **recovery codes**. Save them somewhere safe and offline (a password manager, or
   printed). Without them, a lost phone can lock you out for good.
6. Your Gmail is the "master key" (password resets go there): give it the strongest protection, and add a
   recovery phone number.

---

## G. Know it's working: analytics, uptime, search engines

### G1. Cloudflare Web Analytics (no cookies; already allowed by the site's security settings)
1. Cloudflare → **Workers & Pages → pratul-site → Metrics** → **Web Analytics → Enable**.
   Cloudflare adds its small script to every page by itself. Nothing to paste.
2. Next day: **Analytics & Logs → Web Analytics** shows visits, pages and countries.
   (The privacy page already mentions Cloudflare's cookieless analytics.)

### G2. A free uptime monitor
3. Sign up at **uptimerobot.com** (free plan) → **Add New Monitor** → type **HTTP(s)**, URL
   `https://pratul.dev`, interval 5 minutes → alert contact: your Gmail → **Create**.
   It emails you if the site stops answering.

### G3. Google Search Console
4. Go to **search.google.com/search-console** → **Add property** → choose **Domain** (left box) → type
   `pratul.dev` → **Continue**.
5. Google shows a TXT record (`google-site-verification=...`). If it offers **Start verification** with
   Cloudflare, use that (it adds the record for you). Otherwise copy it, and in Cloudflare → pratul.dev →
   **DNS → Add record**: Type `TXT`, Name `@`, Content: Google's value → Save. Back in Google: **Verify**
   (can take a few minutes).
   (Several TXT records on `@` are fine: Zoho's, SPF and Google's can live side by side.)
6. Left menu **Sitemaps** → enter `sitemap.xml` → **Submit**. It should say **Success**.
7. Optional: **URL inspection** → `https://pratul.dev/` → **Request indexing**.

### G4. Bing Webmaster Tools (also feeds DuckDuckGo and Copilot)
8. Go to **bing.com/webmasters** → sign in → choose **Import from Google Search Console** (the easiest: it
   copies the verified site and sitemap). Or **Add site manually** → verify with the DNS option (a CNAME or
   TXT record it shows you, added in Cloudflare the same way) → **Sitemaps → Submit sitemap** →
   `https://pratul.dev/sitemap.xml`.

---

## H. A bad update went live: roll back

Every push to `main` makes a new deployment, and Cloudflare keeps the old ones.

1. Cloudflare → **Workers & Pages → pratul-site → Deployments**.
2. Find the last deployment that was good (they're listed newest first, with the commit message).
3. Click its **⋯** menu → **Rollback to this deployment** → confirm. The live site switches back within
   seconds. Nothing in GitHub changes.
4. Then fix the mistake in your files calmly. To undo the bad commit in Git (keeps history, safe):
   ```
   git log --oneline -5
   git revert <the bad commit's id>
   git push
   ```
   That push makes a new, fixed deployment.
5. **Never** use `git push --force` on `main` to undo things; `git revert` is the safe way.

If a build *fails* (red in **Deployments**), the live site stays on the last good version by itself. Open
the failed one to read its log: `build-dist.mjs` explains in plain words what's missing.

---

## I. Your contact details (one file, one command)

1. Open `content/contact.json` in VS Code and fill in what you have. Leave the rest as `""`:
   ```json
   {
     "formspreeEndpoint": "xyzabcd",
     "email": "hello@pratul.dev",
     "whatsappNumber": "919876543210",
     "bookingLink": "https://cal.com/...",
     "linkedinUrl": "https://www.linkedin.com/in/...",
     "instagramUrl": ""
   }
   ```
   (Example values; use yours. The WhatsApp number is digits only, with the country code: `91` + the
   number. Formspree: create a free form at formspree.io, with hello@pratul.dev as the destination, and
   copy its ID, the letters after `/f/`.)
2. In the terminal:
   ```
   node tools/set-contact.mjs
   ```
   It writes each detail into every place the site uses it.
3. Optional: add your profile links to `"sameAs": []` in the structured data near the top of `index.html`
   (e.g. `"sameAs": ["https://www.linkedin.com/in/..."]`).
4. Check it locally with Live Server: the form, the email link, WhatsApp, the booking button.
5. Commit and push:
   ```
   git add -A
   git commit -m "Contact details filled in"
   git push
   ```
6. Send yourself a test message through the live form. The first time, Formspree emails you to confirm
   the form. Click that link.

---

## Launch-day checklist

- [ ] A: pratul.dev (and the outreach .com) bought, auto-renew on
- [ ] B: Pages builds from main; pratul.dev Active with HTTPS; www redirects
- [ ] C: `node tools/set-site-url.mjs https://pratul.dev/`, pushed
- [ ] D: the old GitHub Pages address forwards
- [ ] E: hello@pratul.dev receives (and sends, with Zoho); SPF, DKIM, DMARC pass
- [ ] F: transfer lock, DNSSEC, 2FA everywhere, recovery codes saved
- [ ] G: Web Analytics on, uptime monitor on, Search Console + Bing verified, sitemap submitted
- [ ] I: contact.json filled, `node tools/set-contact.mjs`, pushed, test message received
