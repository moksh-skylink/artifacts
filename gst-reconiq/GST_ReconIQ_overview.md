# GST ReconIQ: business and technical overview

Dec 23, 2026 · Dhaval Patel

## 1. The project in one minute

GST ReconIQ checks a business’s purchase bills against the government’s GST record. It shows which tax credit looks safe, which is at risk, and which suppliers to chase.

![Two lists go in, five sorted groups come out. Your purchase register · What you recorded as bought; GSTR-2B from the GST portal · What your suppliers told the government; GST ReconIQ compares them · Supplier, invoice number, date and amounts; Matched · Ready to accept; Differences · Check the gap; Only in books · Chase the supplier; Only in 2B · Bill not recorded; Possible copy · Entered twice?; A person decides: accept, reject, hold or follow up](diagrams/01-at-a-glance.png)

*Figure 1: the whole product in one picture*

The software does the sorting; a person still makes every final decision.

- **Who it is for:** an accountant handling GST for one or more client businesses.
- **Where it stands:** a first working version (MVP), tried only on made-up test data. It is not ready for real tax decisions yet (section 11).
- **What this page describes:** the code on 23 December 2026, including recent fixes that are not yet committed.

## 2. The business problem

When a business buys something, it pays GST to the supplier and can later subtract that amount from the GST it owes. This is **Input Tax Credit (ITC)**. The credit is only safe if the supplier also reported the sale to the government.

**Example:** you buy goods for ₹1,00,000 plus ₹18,000 GST. If your supplier does not report that bill, your ₹18,000 credit is at risk.

What goes wrong in practice:

- A supplier forgets to report a bill, or reports it late.
- An invoice number, amount or GSTIN is typed differently in the two places.
- The same bill is entered twice in the books.
- Nobody remembers which supplier was chased, or what they replied.

![The work moves from checking every row to checking the exceptions. By hand; With GST ReconIQ; Download GSTR-2B from the portal · Compare rows in Excel by eye · Typos and copies slip through · Credit lost or wrongly claimed; Download GSTR-2B from the portal · Upload it with your purchase register · Software sorts rows into five groups · Person reviews only the exceptions; The left side describes a typical manual routine, not a measured one](diagrams/02-before-and-after.png)

*Figure 2: before and after*

The chart below shows why this matters: on the project’s sample data, most rows need no attention at all.

![Only 110 of 527 sample results need a person to look. Blue bars are the exceptions that need review](diagrams/03-sample-results-chart.png)

*Figure 3: synthetic sample data: 500 portal rows and 508 purchase rows, not real figures*

The time saved and money protected have not been measured with real users.

## 3. Business requirements

The business needs to know, every month, which tax credit it can safely claim and why. These requirements are worked out from the code and project notes; there is no signed-off requirements document.

### Who is involved

| Who | What they want |
| --- | --- |
| Accountant (the user) | Finish the monthly check quickly and be able to explain each decision |
| Client business | Claim the full credit it is entitled to, and no more |
| Supplier | A clear message saying which bill is missing or wrong |
| Administrator | Keep financial data private and the system running |

### What the system must do

| No. | The business needs to | In simple words |
| --- | --- | --- |
| BR-1 | Manage several client businesses | Keep each client, and each month, separate |
| BR-2 | Take in both records | Accept GSTR-2B (JSON or Excel) and the purchase register (CSV or Excel) |
| BR-3 | Read messy data | Treat `INV/2025-26/0042` and `INV42` as the same bill |
| BR-4 | Match automatically | Pair bills and sort them into five clear groups |
| BR-5 | Keep a person in charge | Suggest an action, never decide it alone |
| BR-6 | Show the money | Tax in books, tax in 2B, safe to claim and at risk |
| BR-7 | Chase suppliers | Draft a WhatsApp or email message and remember what was sent |
| BR-8 | Close the month | Lock it so nothing changes by accident, with a history |
| BR-9 | Produce reports | Download Excel or CSV for filing and audit |

### How it must behave

| No. | Rule | Why |
| --- | --- | --- |
| NR-1 | Encrypt uploaded files and delete them after 7 days by default | Financial data is sensitive |
| NR-2 | Never write GSTINs, invoice numbers or amounts to logs | Logs are widely readable |
| NR-3 | Calculate money with exact decimals | No rounding drift |
| NR-4 | Check every GSTIN, including its check digit | A wrong GSTIN means the wrong supplier |
| NR-5 | Require a login, and slow down repeated wrong passwords | Stop outsiders |
| NR-6 | Use only made-up data for tests | Protect real clients |

NR-3 and NR-4 are only partly met today (section 11).

## 4. Main business workflow

The work repeats every month for every client: collect two records, let the software compare them, sort out the exceptions, then close the month.

![One month of work, with a loop for items still open. 1. Set up client · Once per business; 2. Open the month · Create a period; 3. Upload two files · 2B and purchase register; 4. Read and clean · Automatic; 5. Match · Automatic, five steps; 6. Review results · Accept, reject or hold; Anything open?; Chase the supplier · WhatsApp or email, logged; Supplier files or fixes · Upload new rows only; 7. Lock the month · No more changes; 8. Export reports · Excel or CSV; 9. Act on GST portal · By hand, outside the tool; yes; no; Blue steps are automatic. Amber steps handle open items.; A locked month can be reopened, with a written reason.](diagrams/04-monthly-workflow.png)

*Figure 4: monthly reconciliation workflow*

The loop on the right is where most of the human effort goes: chasing suppliers until their bills appear.

## 5. Business architecture

The product is six business capabilities, used by an accountant and protected by a common set of safeguards.

![Six business capabilities sit between the people and the safeguards. People and outside parties; Accountant · Uses the tool; Client business · Gives purchase data; GST portal · Manual download; Supplier · Gets follow-ups; What the business does with the tool; 1. Client and month setup · Clients, periods, · supplier contacts; 2. Data intake · Upload, read and · clean both files; 3. Matching · Pair bills, sort into · five groups; 4. Review and decide · Accept, reject, hold, · match by hand; 5. Supplier follow-up · Risk by supplier, · messages and log; 6. Report and close · Credit summary, · exports, month lock; Safeguards under everything; Trust and control · Login, encrypted files, auto-delete, masked logs, GSTIN checks, month lock](diagrams/05-business-architecture.png)

*Figure 5: business architecture*

The tool has no live link to the GST portal: people download GSTR-2B and take final actions there themselves.

## 6. High-level design (HLD)

The system is a web screen, an API that holds the rules, and a background worker that does the matching. They share one database.

![One API in the middle; a background worker does the matching. Server, run with Docker Compose; Web browser; Nginx · HTTPS, live only; Web screens · Streamlit, port 8501; API · FastAPI, port 8000; Email server · Follow-ups; Database · PostgreSQL; File store · Encrypted files; Job queue · Redis and RQ; Worker · Runs matching; Scheduler · Hourly clean-up; match job; reads files, saves results; deletes old files](diagrams/06-high-level-design.png)

*Figure 6: high-level design: the running parts*

| Part | Its job, in simple words |
| --- | --- |
| Web screens | What the accountant sees and clicks; it gets all data through the API |
| API | Checks the login, applies the rules, reads files and saves data |
| Worker | Does the matching in the background so the screen does not freeze |
| Job queue | The waiting line of matching jobs |
| Database | Clients, months, invoices, results and follow-ups |
| File store | The uploaded files, encrypted |
| Scheduler | Deletes files once their keep-until date passes |

**Two setups exist.** The developer setup adds a test mailbox (Mailpit) and a database viewer (Adminer). The live setup adds Nginx for HTTPS and refuses to start with weak or default secrets. A successful live deployment has not been confirmed.

## 7. Low-level design (LLD)

This section shows how the code is arranged, what is stored, and what happens step by step.

### 7.1 How the code is arranged

| Folder | What lives there |
| --- | --- |
| `app/main.py` | Starts the API and connects the routes |
| `app/core/` | Settings, database connection, login tokens, encryption, log masking |
| `app/api/routes/` | The web addresses (endpoints) and most business rules |
| `app/services/` | Matching, import, reports, email, file storage, clean-up, GSTIN check |
| `app/models/`, `app/schemas/` | Database tables and request/response shapes |
| `app/workers/` | Job queue, worker and scheduler |
| `importers/` | Reads and cleans GSTR-2B and purchase files; needs no database |
| `ui/` | The web screens and the code that calls the API |
| `tests/`, `scripts/` | Automated tests, sample-data generator, accuracy report |

### 7.2 What is stored

![Every invoice and result belongs to one client and one month. Client · name, GSTIN (unique) · state, contact, retention days; Vendor · supplier GSTIN and name · email, WhatsApp; Period · month, year, status · lock history; Belongs to one period; GSTR-2B invoice · supplier, number, date · tax amounts, ITC flag; Match result · group, rule, differences · suggestion, decision, note; Book invoice · supplier, number, date · tax amounts; Upload · file type, fingerprint · status, delete-after date; Reconcile run · queued, processing, · done or failed; Follow-up log · supplier, channel · message, status](diagrams/07-data-model.png)

*Figure 7: data model*

There is no user table: the one login comes from settings.

### 7.3 Upload and reconcile

![Files are read at upload; matching runs later, in the background. Web screen · API · Database · Job queue · Worker; 1. Upload a file; 2. Check, fingerprint, encrypt; 3. Save invoices; 4. Imported or error; 5. Reconcile; 6. Note: queued; 7. Add job; 8. Take job; 9. Match and save results; 10. Refresh; 11. Groups and totals](diagrams/08-upload-and-reconcile.png)

*Figure 8: upload and reconcile, step by step*

### 7.4 How matching works

Before matching, data is cleaned: `INV/2025-26/0042` becomes `INV42`, `₹1,23,456.78` becomes `123456.78`, and dates are put in one format. An invoice never pairs with a credit or debit note.

![Five passes, strictest first; a paired invoice is not matched again. 1. Exact · Same GSTIN, invoice number and document type · Matched · or small differences; 2. Similar number · Same GSTIN, number at least 90% alike, taxable value agrees · Needs review; 3. Amount and date · Same GSTIN, total agrees, within 3 days, number at least 70% alike · Needs review; 4. GSTIN typing mistake · Same number and total, GSTIN differs by one or two characters · Always reviewed; 5. Duplicate check · The same invoice entered twice in your books · Possible duplicate; Left over · No partner found on the other side · Only in books · Only in 2B; Amounts agree when the gap is within the larger of ₹1 or 0.1%.](diagrams/09-matching-engine.png)

*Figure 9: matching engine*

| Result group | Meaning | Suggested action |
| --- | --- | --- |
| Matched | Both records agree | Accept |
| Matched with differences | Probably the same bill, but something differs | Accept only for a tiny amount or date gap; otherwise hold |
| Only in books | You recorded it; the supplier has not reported it | Hold and follow up |
| Only in GSTR-2B | The supplier reported it; you have not recorded it | Hold |
| Possible duplicate | Entered twice in books | Review |

A “tiny” gap means under ₹100 and under 1%. A different GSTIN, invoice number or tax type is always held.

**Tax credit figures:** *safe to claim* is the tax on matched bills not rejected, plus bills a person accepted. *At risk* is the tax in your books minus safe to claim.

**Re-running:** notes and decisions are kept. If a supplier files a missing bill later, it is matched and marked for a fresh look.

### 7.5 Locking a month

![A month is either open or locked. OPEN · Changes allowed; RECONCILED (locked) · Read and export only; lock: who and when; unlock: who, when and why](diagrams/10-month-states.png)

*Figure 10: month states*

### 7.6 Main API addresses

Every `/gst` address needs a login token.

| Area | Addresses |
| --- | --- |
| Login and health | `POST /auth/login`, `GET /health` |
| Clients and months | `/gst/clients`, `/gst/clients/{id}/periods`, `/gst/periods/{id}` |
| Files | `/gst/periods/{id}/uploads` |
| Matching | `…/reconcile`, `…/results`, `…/summary`, `…/manual-match` |
| Decisions and locks | `/gst/results/{id}/action`, `/gst/results/bulk-action`, `…/lock`, `…/unlock` |
| Suppliers | `/gst/clients/{id}/vendors`, `…/vendor-risk`, `…/follow-up`, `…/message-draft` |
| Reports | `…/export/excel`, `…/export/csv/{group}` |

`…` stands for `/gst/periods/{id}`.

### 7.7 Security details

- Files are encrypted with Fernet, keys can be rotated, and each file gets a SHA-256 fingerprint.
- Uploads are limited to 20 MB and their content type is checked.
- One login, with a 12-hour token. Too many wrong passwords cause a 15-minute block.
- GSTINs are masked in logs.
- The live setup will not start with weak or default secrets.

## 8. Technical stack

Everything is Python, packaged with Docker so it runs the same way on any machine.

| Layer | Tool | Why it is there |
| --- | --- | --- |
| Language | Python 3.12 | One language for screens, API and matching |
| Web screens | Streamlit | Builds data screens quickly |
| API | FastAPI, Pydantic, Uvicorn | Serves requests and checks their shape |
| Database | PostgreSQL 16, SQLAlchemy 2, Alembic | Stores data; Alembic upgrades the tables |
| Background jobs | Redis, RQ | Queues matching work |
| Data handling | pandas, openpyxl, RapidFuzz | Reads spreadsheets and compares similar text |
| Security | PyJWT, cryptography (Fernet) | Login tokens and file encryption |
| Messaging | SMTP email, WhatsApp link | Supplier follow-ups |
| Running it | Docker Compose, Nginx | Starts all parts; HTTPS when live |
| Developer tools | pytest, Ruff, Mailpit, Adminer | Tests, style checks, test mail, database viewer |

## 9. Standard operating procedures (SOPs)

These seven routines follow from what the software does. They include workarounds for gaps that are still open, and are not yet an approved company policy.

### SOP-1 Set up a new client (once)

1. Open **Clients** and add the business with its GSTIN.
2. Add supplier contacts, one by one or from a CSV file.
3. Done when the client appears on the dashboard.

### SOP-2 Monthly reconciliation

1. Download GSTR-2B for the month from the GST portal.
2. Export the purchase register from your accounting software.
3. Open the **Reconciliation** wizard and choose the client and month.
4. Upload each file **once**. Uploading again doubles the invoices.
5. Compare the imported row count with your file. Skipped rows are not reported.
6. Start matching and wait for the run to show done.

### SOP-3 Review the results

![What to do with each result. Matched · Check the credit is allowed on the portal · Then accept; With differences · Compare with the paper bill · Accept with a note, or follow up; Only in books · Mark Follow up and message the supplier · Do not claim the credit yet; Only in GSTR-2B · Find the bill in your office · Record it, or reject it if it is not yours; Possible duplicate · Check your books for a double entry · Remove the extra copy; keep the genuine bill; Recommended working practice. The tool suggests; the accountant decides.](diagrams/11-review-decisions.png)

*Figure 11: review decisions*

### SOP-4 Chase a supplier

1. Open **Vendor Follow-ups** and pick the supplier with the most tax at risk.
2. Draft a WhatsApp or email message and check the amounts.
3. Send it. An email goes out only if you tick **Send this email now**; WhatsApp you send yourself.
4. Log it, then mark it **Responded** or **Resolved** later.

### SOP-5 Close or reopen a month

1. Check that no item is left without a decision.
2. Click **Mark Reconciled** to lock the month.
3. To correct something, unlock it and write the reason.

### SOP-6 Report and file

1. Download the Excel report, or a CSV for one group.
2. Take the final action on the GST portal yourself.
3. Keep the report with the month’s working papers.

### SOP-7 Keep the data safe (administrator)

1. Set strong passwords and an encryption key before going live.
2. Back up the database and the key; without the key the files cannot be read.
3. Delete client data by hand when no longer needed. Parsed invoices are not auto-deleted.

## 10. MVP features

The MVP (minimum viable product) is the smallest version that does the whole monthly job. All its steps exist; four need more work before real use.

| No. | Feature | What it gives the user | Status |
| --- | --- | --- | --- |
| M1 | Login | Only the accountant gets in | Built |
| M2 | Clients and months | Work kept organised | Built |
| M3 | Upload both records | No retyping | Partly built |
| M4 | Read and clean data | Messy files become comparable | Partly built |
| M5 | Five-pass matching | Hours of comparing done automatically | Built |
| M6 | Review and manual match | A person keeps control | Built |
| M7 | Tax credit summary | Safe and at-risk money at a glance | Partly built |
| M8 | Month lock | Closed work stays closed | Built |
| M9 | Excel and CSV reports | Evidence for filing and audit | Built |
| M10 | Supplier follow-up | Chase missing bills and keep a record | Built |
| M11 | Data protection | Encrypted files, masked logs, auto-delete | Partly built |
| P1 | Users and roles (after MVP) | Several staff with different rights | Not built |
| P2 | Accounting software link (after MVP) | No manual export | Not built |
| P3 | GST portal and IMS link (after MVP) | No manual download or re-entry | Not built |

## 11. Gaps and next steps

Do not rely on the tool for real filing yet: some cases can overstate the credit that looks safe.

| Gap today | Why it matters |
| --- | --- |
| Bills marked “ITC not available” still count as safe | Credit may be overclaimed |
| Uploading a file again adds its invoices twice | Totals become wrong |
| Rows that fail to import are not reported | Bills can go missing unnoticed |
| GSTINs in uploaded files are not checked | Bad data enters matching |
| Not tested with real GST portal files; the date field name is unconfirmed | Real files may import nothing |
| Column choices made on screen are not sent to the server | The user’s choice is ignored |
| The IMS page suggests Reject for possible duplicates | A genuine bill could be rejected |
| Deleting a client or month leaves its encrypted files | Data is kept longer than intended |
| Parsed invoices and messages are never auto-deleted | Same privacy concern |
| Exports do not neutralise spreadsheet formulas | A hostile name could run in Excel |
| One login, no users or roles | No record of who did what |
| Starting on the default SQLite database fails | Setup needs PostgreSQL |
| Sample data gives books-only bills zero tax | The demo cannot show that money at risk |

![Fix the numbers first, then harden, then grow. 1. Trust the numbers · Correct tax credit rules · Replace files on re-upload · Report skipped rows · Check every imported GSTIN · Test with real, masked files; 2. Make it safe to run · Delete files with records · Safe Excel and CSV exports · Fairer login blocking · One matching run at a time · Health checks and alerts; 3. Grow the product · Users and roles · Accounting software link · GST portal and IMS link · Faster screens at scale](diagrams/12-roadmap.png)

*Figure 12: suggested order of work, no dates set*

The full technical list, with line references, is in `docs/REVERSE_ENGINEERING_REPORT.md` in the project.

## 12. Plain-word glossary

| Term | Meaning |
| --- | --- |
| GST | Goods and Services Tax, India’s sales tax |
| GSTIN | A business’s 15-character GST number |
| IGST, CGST, SGST | The tax parts: between states, central, and state |
| ITC | Input Tax Credit: GST paid on purchases that you can subtract |
| Purchase register | Your own list of purchases |
| GSTR-2B | The portal’s monthly list of what suppliers reported selling to you |
| IMS | Invoice Management System: the portal screen to accept or reject bills |
| Reconciliation | Checking that two records agree |
| Credit note | A document that reduces an earlier bill |
| HLD / LLD | High-level design (the big picture) / low-level design (the detail) |
| API | The doorway other programs use to talk to the system |
| Worker and queue | A background helper and its waiting line of jobs |
| Encryption | Scrambling data so only the key holder can read it |
