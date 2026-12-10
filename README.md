# CIT Info-Mail Generator

A web app that turns a Google Sheet into a formatted CIT Info-Mail newsletter. You can preview it, download it as an editable email draft (no login needed), save it to your mailbox's Drafts folder, send a test, and then send it to a central mailing list address (which broadcasts it to everyone) through your own CIT/LRZ mail account.

---

## Contents

1. [Preparing the Google Sheet](#1-preparing-the-google-sheet)
2. [Sharing the sheet with the app](#2-sharing-the-sheet-with-the-app)
3. [Workflow](#3-workflow)
4. [What the generated email looks like](#4-what-the-generated-email-looks-like)
5. [Security and privacy](#5-security-and-privacy)
6. [Troubleshooting](#6-troubleshooting)
7. [For developers](#7-for-developers)

---

## 1. Preparing the Google Sheet

The spreadsheet needs **two tabs**, named exactly `email` and `content` (all lowercase). Recipients are not stored in the sheet. You enter the central mailing list address during the final send.

> **Sample sheet:** [CIT Info-Mail sample Google Sheet](https://docs.google.com/spreadsheets/d/1RcafOBysmP5FtEY-MQXNDwShknmmq_DiGHq5X6LiAt4/edit?usp=sharing). Make a copy (**File → Make a copy**) and use it as a template.

### Spreadsheet title → email subject

The **name of the spreadsheet** (the title at the top left in Google Sheets) becomes the email subject and the newsletter heading, e.g. `CIT Info-Mail November 2026`.

### Tab `email` — introduction text

| Cell | Content |
|------|---------|
| `A1` | The introduction text that appears at the top of the newsletter. |

- Line breaks inside the cell are kept.
- Formatting is kept, including **bold**, *italic*, underline, strikethrough, text color and links.
- Plain URLs and email addresses become clickable links automatically.

### Tab `content` — newsletter entries

Row 1 holds the headers. Every row after that is one entry.

| Column | Header | Required | Description |
|--------|--------|----------|-------------|
| A | Category | yes | Section the entry belongs to, e.g. `Events`, `Job Offers`, `Scholarships`. Rows without a category are skipped. |
| B | Title | recommended | Headline of the entry. |
| C | Date | optional | Event date in German format `DD.MM.YYYY` — day.month.year (e.g. `05.11.2026` = 5 November 2026). |
| D | Deadline | optional | Deadline in German format `DD.MM.YYYY`. |
| E | Further Information | optional | A URL or text. It appears after the description as **"Weblink: ..."** with the cell content (URLs become clickable). |
| F | Description | optional | Body text. Formatting, line breaks and links are kept, the same as the intro. |

Example:

| Category | Title | Date | Deadline | Further Information | Description |
|----------|-------|------|----------|---------------------|-------------|
| Events | Welcome Day | 05.11.2026 | | https://www.cit.tum.de/... | Join us for ... |
| Events | Career Fair | 20.11.2026 | 10.11.2026 | | Meet companies ... |
| Job Offers | Student Assistant (HiWi) | | 30.11.2026 | https://... | We are looking for ... |

**How entries are grouped and sorted**

- Categories appear in this fixed order (matching ignores upper/lower case and extra spaces):
  1. General information
  2. Global
  3. Funding opportunities
  4. Global Funding opportunities
  5. Prizes and Awards
  6. Events, Talks, Visits
  7. Information for Doctoral Candidates and Postdocs
  8. Call for Applications: Professorships
- Any other categories come after this list, sorted **alphabetically**.
- Within each category, entries are sorted by date, **earliest first**:
  - The earlier of *Date* and *Deadline* decides the position.
  - If two entries tie, the other date decides.
  - Entries with **neither** a date nor a deadline go to the **bottom** of their category, in sheet order.
- A cell may also hold a range like `05.11.2026 – 07.11.2026`. The first date is used for sorting, and the text is shown exactly as written.
- Two-digit years (`05.11.26`) work, and so do real date-formatted cells.
- Rows that are completely empty are ignored, so blank rows between entries are fine.

---

## 2. Sharing the sheet with the app

The app reads your sheet through a Google service account. Before loading, share the spreadsheet with this address as a **Viewer**:

```
cit-infomail-reader@cit-info-mail.iam.gserviceaccount.com
```

In Google Sheets: **Share** → paste the address → role **Viewer** → **Send**. You can uncheck "Notify people".

If you skip this step, loading fails with a message asking you to share the sheet.

---

## 3. Workflow

The page works step by step, and each step only appears once the previous one has succeeded.

```
Paste Sheet URL → Load Newsletter → Preview → Download Draft (optional, no login)
                                                → Login → Save as Draft (optional) → Test Email → Final Send
```

### Step 1 — Load the newsletter

1. Paste the Google Sheet URL (e.g. `https://docs.google.com/spreadsheets/d/.../edit`) into **Google Sheet URL**.
2. Optional: tick **Ignore entries with a Date / Deadline before** and pick a date. Entries whose Date and Deadline both fall before that date (i.e. their latest date is earlier than the chosen day) are left out of the preview, the test email and the final send. Entries with both Date and Deadline blank are always kept.
3. Click **Load Newsletter**.
4. The app reads both tabs and builds the email. It then shows the title, the number of categories and entries, and a live **Preview**.

If you change the sheet, just click **Load Newsletter** again. Sending always uses the latest version of the sheet.

### Step 2 — Download draft (optional, no login)

The **Download Draft** section appears below the preview. Use it to open the newsletter in your own mail program and send it from there, without logging in to this app.

| Button | Use with |
|--------|----------|
| **Download Draft (.eml)** | Any mail program except Apple Mail, on Windows, Linux or other systems (e.g. Outlook for Windows, Thunderbird). |
| **Download for Outlook Mac (.emltpl)** | **Outlook for Mac.** It opens directly as an editable new email. |

1. Click the button for your mail program. The file is named after the spreadsheet title.
2. Open the downloaded file. It contains the subject and the full newsletter, with **no recipients**.
3. Add recipients, edit if needed, and send it from your own account.

> **Do not use Apple Mail.** Opening the file in Apple Mail shows it read-only, and editing it requires **Message → Send Again**. Send Again rewrites the table-of-contents jump links to `x-msg://…` links, so they no longer work for recipients, who get the error *"No application set to open the URL x-msg://…"*. Several workarounds were tested (named and `id` anchors, non-empty anchors, `Content-Location`, `<base href>`, the Apple draft header); none of them stop the rewrite. On macOS, use the `.emltpl` file with Outlook for Mac instead.

### Step 3 — Login

The **Login** section appears after the newsletter has loaded. Emails go out through **your own** CIT/LRZ mail account.

| Field | What to enter |
|-------|---------------|
| Email configuration | Your mail service. Sets the IMAP server used for **Save as Draft** (see the table below). |
| IMAP Server / Port | Only shown for **Other mail service**. Both are required, e.g. `imap.example.com` and `993`. |
| Email | An email address that belongs to your account, e.g. `max.mustermann@tum.de`. Used as the sender. |
| Password | Your mail password (for CIT: your CIT password) |
| Username (optional) | Only if different from your mail address, e.g. `musterma` (your CIT login **without** `@cit.tum.de`). If left empty, the email address is used as login. |

Available email configurations:

| Configuration | Auto-selected for | IMAP server | SMTP server |
|---------------|-------------------|-------------|-------------|
| TUM Exchange (default) | `@tum.de`, `@mytum.de` | `xmail.mwn.de:993` (TLS) | `SMTP_HOST` |
| CIT Mail | `@cit.tum.de`, `@in.tum.de` | `mail.cit.tum.de:993` (TLS) | `SMTP_HOST` |
| Mathematics Mail | `@ma.tum.de` | `mail.ma.tum.de:993` (TLS) | `mail.ma.tum.de:465` (TLS) |
| Other mail service | — | entered by you (TLS) | `SMTP_HOST` |

When you type your email address, the matching configuration is selected automatically. You can still change it manually afterwards.

The app checks your login against the mail server. If it succeeds, you stay logged in for 8 hours or until you click **Log out**.

> The sender address must be one LRZ has assigned to your account. Any other address is rejected with `Sender address rejected: not owned by user`.

For more on your CIT mail account (login, password, addresses), see the [CIT-Mail documentation](https://wiki.ito.cit.tum.de/bin/view/CIT/ITO/Docs/Services/E-Mail/CIT-Mail/?language=de).

### Step 4 — Save as draft (optional)

1. The **Save as Draft** section appears after a successful login, above **Test Email**.
2. Click **Save to Drafts**. The app loads the latest version of the sheet and saves the newsletter to the **Drafts** folder of your mailbox via IMAP.
3. The draft has the spreadsheet title as subject, the full newsletter as body, and **no recipients**. Open it in your mail client (e.g. Outlook, Thunderbird or webmail), add recipients or edit it, and send it from there if you prefer.

The draft uses the same username and password as the **Login** step, so you don't need to enter anything else. It connects to the IMAP server of the **Email configuration** you chose at login, over TLS with password authentication. To use a different server, log out and log in again with another configuration.

The app looks for the mailbox's special Drafts folder first, then a folder named `Drafts` or `Entwürfe`. For the official IMAP settings, see the LRZ page [Mailservice für Beschäftigte und Studierende der TU München](https://doku.lrz.de/mailservice-fuer-beschaeftigte-und-studierende-der-tu-muenchen-4427202.html).

### Step 5 — Send a test email

1. The **Test Email** section appears after a successful login.
2. Enter one address, or several separated by `;`, e.g. `max.mustermann@tum.de; colleague@tum.de`. The limit is 20.
3. Click **Send Test Email** and confirm.
4. Every address receives the newsletter with the subject `[TEST] <title>`.
5. Check the email in your mail client: layout, links, dates and the table of contents.

### Step 6 — Final send

1. In the **Final Send** section, enter the **central mailing list address**, e.g. `mailing-list@tum.de`. The mailing list then broadcasts the newsletter to all its members. You can also enter several addresses (up to 20) separated by `;`, e.g. `mailing-list@tum.de; addr1@tum.de; addr2@tum.de`.
2. Click **Send Newsletter**.
3. Two confirmation dialogs appear:
   - one showing the address(es) the newsletter will be broadcast to
   - one asking whether you have already sent and checked a test email
4. The newsletter is sent **once**, directly to the address(es) you entered, with the spreadsheet title as subject.
5. A status message confirms where it was sent.

---

## 4. What the generated email looks like

1. **Heading**: the spreadsheet title
2. **Introduction**: from `email!A1`
3. **Content**: a clickable table of contents, grouped by category, listing every entry title. Each link jumps to its entry; the jump targets are the visible entry titles and the "Content" heading (`<a name id>` wrapped around the text)
4. **Sections**: one per category, each containing its sorted entries:
   - **Title**
   - **Date: …** and **Deadline: …** in bold, only when filled in, shown above the description with the same line spacing
   - Description
   - **Weblink: …** with the content of column E, shown after the description, only when column E is filled in

The HTML uses inline styles, so it displays correctly in Outlook, Thunderbird, Apple Mail and webmail clients. Recipients reading the mail in Apple Mail can use the jump links normally. Only re-sending a downloaded draft through Apple Mail's **Send Again** breaks them (see [Step 2](#step-2--download-draft-optional-no-login)).

---

## 5. Security and privacy

- **Google access is read-only.** The service account can only read sheets that were shared with it explicitly.
- **Login credentials are never saved on the server.** After a successful login they are encrypted (AES-256-GCM) and kept in an HTTP-only, secure cookie in your browser. The cookie expires after 8 hours, and **Log out** deletes it right away. The same credentials are used for SMTP sending and for saving drafts via IMAP, and both connections use TLS.
- Each user sends from their own account, so mails come from you and not from a shared address.
- No recipient list is stored in the app or the sheet. The newsletter only goes to the addresses you type in.

---

## 6. Troubleshooting

| Message | Cause / fix |
|---------|-------------|
| *Share this Google Sheet with cit-infomail-reader@… as Viewer* | The sheet is not shared with the service account. See [section 2](#2-sharing-the-sheet-with-the-app). |
| *Unable to parse range* / tab not found | A tab is missing or misspelled. It must be exactly `email` and `content`. |
| *SMTP login failed* | Wrong password, or your server doesn't accept the email address as login. Fill in **Username**, e.g. the CIT login **without** `@cit.tum.de`. |
| *Could not save the draft via IMAP (server:port)* | The mail server rejected your login for IMAP. Check that the **Email configuration** matches your mailbox and that your username and password are correct, or log out and log in again with your **Username** filled in. See the [LRZ mail settings](https://doku.lrz.de/mailservice-fuer-beschaeftigte-und-studierende-der-tu-muenchen-4427202.html). |
| *Sender address rejected: not owned by user* | Your **Email** doesn't belong to your account. Use your official TUM/CIT address. |
| *Invalid Email address* | One of the test or broadcast addresses is malformed. Separate multiple addresses with `;`. |
| *No application set to open the URL x-msg://…* (for recipients) | The newsletter was re-sent from Apple Mail with **Send Again**, which breaks the jump links. Use the `.emltpl` file with Outlook for Mac, or send through the app after logging in. |
| An entry is missing | Column A (Category) is empty for that row. |
| Sorting looks wrong | Write dates as `DD.MM.YYYY`. Text such as `TBA` counts as no date and goes to the bottom. |

---

## 7. For developers

Built with Next.js (App Router), `@googleapis/sheets`, `nodemailer` and `imapflow`.

### Project structure

| Path | Purpose |
|------|---------|
| `components/info-mail-generator.tsx` | Main page: sheet URL input and load |
| `components/newsletter-panel.tsx` | Summary, preview, draft download (`.eml` / `.emltpl`), save as draft, test email and final send |
| `components/smtp-login.tsx` | SMTP login form |
| `lib/newsletter.ts` | Reads the sheet (with formatting), sorts entries, builds the email HTML |
| `lib/mailer.ts` | SMTP transport, login check and sending |
| `lib/mail-providers.ts` | Email configurations (IMAP servers) and validation of custom servers |
| `lib/eml.ts` | Builds the downloadable draft in the browser: MIME message with no recipients, `X-Unsent: 1`, base64 HTML part. The same content is saved as `.eml` or `.emltpl` |
| `lib/imap.ts` | IMAP connection, Drafts folder lookup and saving the draft |
| `lib/smtp-session.ts` | Encrypted session cookie for SMTP credentials |
| `app/api/load` | `POST` → loads and renders the newsletter |
| `app/api/login` | `POST` → checks the SMTP login and sets the session · `DELETE` → logs out |
| `app/api/save-draft` | `POST` → saves the newsletter (no recipients) to the Drafts folder via IMAP |
| `app/api/send-test` | `POST` → sends a test email to the given addresses |
| `app/api/send` | `POST` → sends the newsletter to the central broadcast address |

### Environment variables

| Variable | Description |
|----------|-------------|
| `GOOGLE_CLIENT_EMAIL` | Service-account email |
| `GOOGLE_PRIVATE_KEY` | Service-account private key (literal `\n` is supported) |
| `SMTP_HOST` | SMTP server, e.g. `postout.lrz.de` |
| `SMTP_PORT` | Optional, default `465` |
| `SMTP_SECURE` | Optional, default `true` |
| `IMAP_HOST` | Optional fallback when a session has no email configuration, default `xmail.mwn.de` ([LRZ settings](https://doku.lrz.de/mailservice-fuer-beschaeftigte-und-studierende-der-tu-muenchen-4427202.html)) |
| `IMAP_PORT` | Optional, default `993` (TLS) |
| `SESSION_SECRET` | Random string used to encrypt the SMTP session cookie |

You can use `GOOGLE_SERVICE_ACCOUNT_JSON` (the full JSON) or `GOOGLE_APPLICATION_CREDENTIALS` (a key file path) instead of the two Google variables.

### Run locally

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

This repository is linked to a [v0](https://v0.app) project. Changes merged into `main` deploy automatically to Vercel.
