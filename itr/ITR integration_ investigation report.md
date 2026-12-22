# ITR integration: investigation report

Ways to connect our CRM to income tax return (ITR) data and filing, with API costs and risks. Researched 22 December 2026. Cost figures are illustrative floors, not quotes.

## Key findings

|  | Topic | Finding |
| --- | --- | --- |
| 1 | Two routes | Register as an e-Return Intermediary (ERI) and call the department’s APIs, or buy APIs from a vendor |
| 2 | Client consent | Needed for every client; adding a client uses an OTP |
| 3 | Cost | No per-call fee found for direct ERI access. Vendor filing price is not published |
| 4 | Suggested start | Read data through a vendor trial; check ERI eligibility before building filing |

## API operations

|  | Operation | Direct ERI | Vendor | Client consent |
| --- | --- | --- | --- | --- |
| 1 | ERI login and session | Yes | Handled or wrapped | ERI’s own credentials |
| 2 | Add or register client | Yes | Varies | OTP |
| 3 | Prefill data | Yes | Confirm | Yes |
| 4 | Validate and submit ITR | Yes | Confirm | Yes |
| 5 | E-verify return | Yes | Confirm | OTP |
| 6 | ITR-V acknowledgement | Confirm | Sandbox | Yes |
| 7 | Download past ITR | Confirm | Deepvue, IDSPay | Yes |
| 8 | 26AS / Form 168 | Confirm | Deepvue, IDSPay (26AS) | Yes |
| 9 | AIS | Confirm | Deepvue | Yes |

“Confirm” means we did not verify this operation in the pages read.

## Providers and links

|  | Provider | What it offers | Price | Provider page | Pricing or registration page |
| --- | --- | --- | --- | --- | --- |
| 1 | Income Tax Department (direct) | ERI APIs | Registration fee ₹4,000 reported by ClearTax; confirm | [Open](https://www.incometax.gov.in/iec/foportal/api-specifications) | [Open](https://www.incometax.gov.in/iec/foportal/help/eri/registration) |
| 2 | Sandbox.co.in | ERI-based APIs, ITR-V, tax calculation | Plans ₹899 / ₹8,399 / ₹16,699 plus wallet charges; confirm period and quota | [Open](https://docs.sandbox.co.in/income-tax-api/compliance-apis/eri-api/itr-v) | [Open](https://sandbox.co.in/pricing) |
| 3 | Deepvue | ITR, 26AS, AIS download and parsing | From ₹2 per check (general rate, not ITR-specific) | [Open](https://docs.deepvue.ai/reference/itr/introduction) | [Open](https://deepvue.ai/pricing/) |
| 4 | IDSPay | ITR and 26AS download | Pay per use; no rate seen | [Open](https://idspay.in/itr-file-download-api) | Not found |

## Cost per client per year (incl. 18% GST)

|  | Scope | Calls assumed | 1 client | 50 clients | 100 clients | 500 clients |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Read: ITR, 26AS, AIS | 3 | ₹7.08 | ₹354 | ₹708 | ₹3,540 |
| 2 | Full yearly cycle through a vendor | 10 | ₹23.60 | ₹1,180 | ₹2,360 | ₹11,800 |

Uses Deepvue’s general “from ₹2” rate, so real ITR calls may cost much more. Deepvue lists no filing APIs, so the full row is only a budgeting floor. Ten calls assumed: add client, OTP, prefill, 26AS, AIS, validate, submit, e-verify, status, acknowledgement. Plan fees are not included.

## Free tiers

|  | Option | What is free | Limit |
| --- | --- | --- | --- |
| 1 | Income tax portal | Manual filing and statements | Not an API |
| 2 | Sandbox.co.in | 14-day trial (reported by gstinapi.in) | Testing only |
| 3 | Deepvue | Trial with real data | Size not published |

## API and connection risks

|  | Risk | Mitigation | Level |
| --- | --- | --- | --- |
| 1 | ERI approval is refused or slow; needs eligibility, a digital signature and a security audit certificate | Check eligibility first; use an existing ERI meanwhile | High |
| 2 | A vendor logs in with the client’s portal password, or scrapes the portal | Ask for the access method in writing; accept only consent-based, permitted access | High |
| 3 | OTP goes to the client’s phone and they do not respond | Schedule with the client, allow resend | High |
| 4 | Portal slow near filing deadlines | Queue, retry, file early | High |
| 5 | Retry after timeout causes duplicate or unknown filing | Check status before resubmitting | High |
| 6 | Wrong return filed | Client and CA approval, audit log | High |
| 7 | PAN and income data leak | Encrypt, restrict access, record consent, review DPDP duties | High |
| 8 | Income-tax Act, 2025 changes forms and fields, e.g. 26AS to Form 168 | Support both old and new years; test each filing season | High |
| 9 | Vendor price change or shutdown | Keep a swappable provider layer | Medium |

Levels are our judgement.

## Still to verify

|  | Item | Reason |
| --- | --- | --- |
| 1 | ERI eligibility, fee and current API version | Published specs found date from 2021 |
| 2 | Vendor quote for ITR calls and filing | No ITR-specific price found |
| 3 | Which year Form 168 first applies | Sources disagree; most say tax year 2026-27 |
| 4 | How each vendor authenticates the taxpayer | Legal and security risk |

## Sources

|  | Source | Link |
| --- | --- | --- |
| 1 | Add client API flow | [Open](https://www.incometax.gov.in/iec/foportal/sites/default/files/2021-11/API_AddClientFlow_v1.1.pdf) |
| 2 | ERI API specification | [Open](https://www.incometax.gov.in/iec/foportal/sites/default/files/2021-11/ERI%20API%20Specification_v1.1.pdf) |
| 3 | ERI eligibility and fee | [Open](https://cleartax.in/s/e-return-intermediary-eri-income-tax) |
| 4 | Form 168 | [Open](https://help.myitreturn.com/hc/en-us/articles/60665699481241-Form-26AS-replacement-Form-168) |
| 5 | Trial list | [Open](https://www.gstinapi.in/gst-verification-api-comparison) |