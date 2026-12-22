# GST integration: investigation report

API providers, costs and risks for adding GST data to our CRM. Researched 22 December 2026. Public prices change, so confirm in writing before purchase. Rupee figures are estimates built on the assumptions shown.

## Key findings

|  | Topic | Finding |
| --- | --- | --- |
| 1 | Access | Through a GSP or a vendor connected to one. Public data needs no client OTP; account data and filing do. |
| 2 | API cost per client per month | About ₹1.42 public only, ₹4.25 with account data, ₹114 with filing |
| 3 | Annual GST API cost, 100 clients | About ₹1,699 public only, ₹5,098 with account data, ₹136,219 with filing |
| 4 | Main cost driver | Filing API calls |
| 5 | Biggest unknown | Direct GSP quotes for filing and account data |

## API operations

|  | Operation | Client OTP | Phase |
| --- | --- | --- | --- |
| 1 | GSTIN search, PAN to GSTIN, HSN/SAC | No | 1 |
| 2 | Return filing status and history | No | 1 |
| 3 | OTP request, token, refresh | Yes | 2 |
| 4 | GSTR-2A, 2B, 4A, IMS actions | Yes | 2 |
| 5 | Ledger balances, challan | Yes | 2 |
| 6 | Notices, orders, DRC-01B/01C | Yes | 2 |
| 7 | GSTR-1, 1A, 3B, 9, 9C save and file | Yes | 3 |
| 8 | CMP-08, GSTR-4 to 8, ITC-03/04 | Yes | 3 |
| 9 | E-invoice and e-way bill | Separate login | Optional |

## Providers compared

|  | Provider | Published price | What we know | Checked | Provider page | Pricing page |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | gstinapi.in | ₹0.40–0.80 per credit (₹0.30 on volume), plus GST | Lookups 1 credit; 2B and e-invoice 3; offers GSTR-1/3B filing | Own site | [Open](https://www.gstinapi.in/) | [Open](https://www.gstinapi.in/pricing) |
| 2 | APIserver.in | ₹0.22 lookup, ₹1.00 return status, incl. GST | Public checks; claims lowest price | Own site | [Open](https://apiserver.in/) | Not found |
| 3 | GSTZen | ₹5 per call (practitioner plan) plus record transfer; validation ₹3,500/5,000 calls a year | Returns, 2A, e-way bill | Own site | [Open](https://gstzen.in/) | [Open](https://gstzen.in/a/pricing-for-tax-consultant.html) |
| 4 | IndiaCos | ₹0.40 per call (its Postman page says ₹0.16; confirm) | Company and GST checks | Third-party blog, 3 Nov | [Open](https://indiacos.com/api/docs) | Not found |
| 5 | WhiteBooks | Quote | GSP; broadest catalogue; Java SDK; free sandbox | Own site | [Open](https://whitebooks.in/apis/gst) | [Open](https://whitebooks.in/about/pricing) |
| 6 | Sandbox.co.in | Plans ₹899 / ₹8,399 / ₹16,699 plus per-call wallet charges | Lookups, tracking, filing; period and quota unconfirmed | Own site | [Open](https://sandbox.co.in/gst) | [Open](https://sandbox.co.in/pricing) |
| 7 | Appyflow | ₹0.50 per call below ₹1,000 recharge, ₹0.40 above; 50 free | GSTIN lookup | Own site | [Open](https://appyflow.in/verify-gst/) | [Open](https://appyflow.in/verify-gst/) |
| 8 | gstincheck.co.in | ₹0.80 (1,000 min), ₹0.60 (2,500 min); 20 free | GSTIN lookup only | Own site | [Open](https://gstincheck.co.in/index.html) | [Open](https://gstincheck.co.in/pricing.html) |
| 9 | Deepvue | From ₹2 per check | KYC and GST checks | Own site | [Open](https://deepvue.ai/) | [Open](https://deepvue.ai/pricing/) |
| 10 | Masters India | Not shown | GSP; callback | gstinapi list, 1 Nov | [Open](https://www.mastersindia.co/gst-number-verification-api-bulk-utility/) | Not found |
| 11 | ClearTax | Not shown | Sales contact | gstinapi list, 1 Nov | [Open](https://docs.cleartax.in/cleartax-docs/gst-gsp-api/gst-gsp-api-reference) | Not found |
| 12 | Surepass | Not shown | Sandbox; form | gstinapi list, 1 Nov | [Open](https://surepass.io/gst-verification-api/) | Not found |
| 13 | Cashfree | Not shown | ₹100 trial credit | gstinapi list, 1 Nov | [Open](https://www.cashfree.com/gst-verification/) | Not found |
| 14 | Perfios | Not shown | Subscription | gstinapi list, 1 Nov | [Open](https://perfios.ai/gst-verification-api/) | Not found |
| 15 | Signzy | Not shown | Demo | gstinapi list, 1 Nov | [Open](https://www.signzy.com/fintech-apis/india-stack) | Not found |
| 16 | IDfy | Not shown | Trial | gstinapi list, 1 Nov | [Open](https://www.idfy.com/gst-api/) | Not found |

gstinapi.in’s comparison is written by a seller. “Not shown” means no price was found, not that the service is missing. “Not found” in the pricing column means we have no pricing page link for that provider.

## Cost per client per month (all operations)

|  | Operation | Calls or credits | Rate | Cost before GST | Scope |
| --- | --- | --- | --- | --- | --- |
| 1 | GSTIN check | 1 credit | ₹0.40 | ₹0.40 | All |
| 2 | Return status | 2 credits | ₹0.40 | ₹0.80 | All |
| 3 | GSTR-2B fetch | 3 credits | ₹0.40 | ₹1.20 | Phase 2 read |
| 4 | GSTR-2A fetch (price assumed same as 2B) | 3 credits | ₹0.40 | ₹1.20 | Phase 2 read |
| 5 | GSTR-1 filing | 7 calls | ₹5 | ₹35 | Full |
| 6 | GSTR-3B filing | 5 calls | ₹5 | ₹25 | Full |
| 7 | 2A/2B reconciliation | 2 calls | ₹5 | ₹10 | Full |
| 8 | Ledger, challan, notices | 4 calls | ₹5 | ₹20 | Full |
| 9 | Record transfer allowance (assumed) | — | — | ₹5 | Full |
| 10 | Total, public | 3 credits |  | ₹1.20 (₹1.42 with GST) |  |
| 11 | Total, read | 9 credits |  | ₹3.60 (₹4.25 with GST) |  |
| 12 | Total, full | 18 calls + 3 credits |  | ₹96.20 (₹113.52 with GST) |  |
| 13 | Optional: e-invoice | 3 credits each | ₹0.40 | ₹1.20 per invoice | Extra |

Full scope uses the public lookups plus per-call rows; it replaces the two read rows with per-call reconciliation. Filing call counts and ₹5 rate come from GSTZen’s software pricing, used as a benchmark, not an API quote. One monthly filer assumed; annual returns, OTP retries and corrections add cost.

## Annual GST API cost by client count (incl. GST)

|  | Scope | 50 clients | 100 clients | 500 clients |
| --- | --- | --- | --- | --- |
| 1 | Phase 1: public data | ₹850 | ₹1,699 | ₹8,496 |
| 2 | Phases 1–2: plus account data (read) | ₹2,549 | ₹5,098 | ₹25,488 |
| 3 | Phases 1–3: all operations incl. filing | ₹68,110 | ₹136,219 | ₹681,096 |

GST API fees only. Optional e-invoice calls are extra and depend on invoice volume.

## API and connection risks

|  | Risk | Impact | Mitigation | Level |
| --- | --- | --- | --- | --- |
| 1 | Client does not enable API access or picks the wrong GSP–ASP pair | Connection fails | Setup guide and connection test | High |
| 2 | OTP goes to the client’s or accountant’s phone | Delays | Collect contact early, send reminders | High |
| 3 | Session lasts about 6 hours; access ends after 30 days at most | Sync stops | Auto-refresh, expiry alerts | High |
| 4 | GST portal slow or down near due dates | Late filing | Queue, retry, file early, keep manual route | High |
| 5 | Timeout causes duplicate or unknown filing | Wrong records | Check status before retrying; unique request IDs | High |
| 6 | Wrong data filed | Penalty, liability | Client approval step and audit trail | High |
| 7 | Tax data leak | Legal and trust damage | Encrypt, limit access, consent, review DPDP duties | High |
| 8 | Vendor outage, shutdown or price rise | Service and budget | Swappable provider layer, contract SLA | Medium |
| 9 | Reseller between us and the GSP | Extra failure point | Ask who holds the GSP licence | Medium |
| 10 | GSTN changes fields or rules | Features break | Monitor changelogs, tolerant parsing | Medium |
| 11 | Credits or wallet run out, rate limits | Calls fail | Balance alerts, caching, scheduled sync | Medium |

Levels are our judgement.

## Still to verify

|  | Item | Why it matters |
| --- | --- | --- |
| 1 | GSP quotes (WhiteBooks, Masters India, one more) | Filing cost could differ a lot from the benchmark |
| 2 | Sandbox.co.in billing period, quota and wallet rates | Cannot compare without them |
| 3 | Sandbox test of OTP and 2B fetch | Confirms the connection works |
| 4 | Data storage, retention and resale terms | Privacy compliance |
| 5 | Actual client and invoice volumes | Drives API budget |

## Sources

|  | Source | Link |
| --- | --- | --- |
| 1 | WhiteBooks | [Open](https://whitebooks.in/apis/gst) |
| 2 | gstinapi comparison | [Open](https://www.gstinapi.in/gst-verification-api-comparison) |
| 3 | gstinapi 2B | [Open](https://www.gstinapi.in/gst-return-api/gstr-2b-api) |
| 4 | APIserver | [Open](https://apiserver.in/) |
| 5 | GSTZen per call | [Open](https://gstzen.in/a/pricing-for-tax-consultant.html) |
| 6 | GSTZen validation | [Open](https://gstzen.in/gst-validator-api-pricing-details) |
| 7 | Sandbox | [Open](https://sandbox.co.in/pricing) |
| 8 | Appyflow | [Open](https://appyflow.in/verify-gst/) |
| 9 | gstincheck | [Open](https://gstincheck.co.in/pricing.html) |
| 10 | Deepvue | [Open](https://deepvue.ai/pricing/) |
| 11 | IndiaCos review | [Open](https://blogs.ecourtsindia.com/2026/11/03/indiacos-api-gst-cin-din-verification/) |
| 12 | GST API access | [Open](https://tallysolutions.com/gst/gst-asp-consent-what-is-it-and-how-will-it-work-for-taxpayers/) |