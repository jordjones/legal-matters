# Entity Governance & Standing Sheet (`profile/entities/<slug>.md`)

> Copy this template to `profile/entities/<entity-slug>.md` for each operating entity, holding company, or subsidiary. Cross-referenced during `WF1`, `WF2`, and `WF7` (`WF7_REPLOCK`) to enforce Zero Representation Drift.

## 1. Core Registration Facts

- **Entity Slug**: `example-entity-llc`
- **Exact Legal Name**: `[PROFILE GAP: exact_legal_name]`
- **Entity Form**: `[PROFILE GAP: entity_form_llc_or_corp]`
- **Jurisdiction of Formation**: `[PROFILE GAP: formation_jurisdiction]`
- **Formation Date**: `[PROFILE GAP: formation_date]`
- **State Registry / Charter File Number**: `[PROFILE GAP: state_file_number]`
- **Federal Tax Classification**: `[PROFILE GAP: tax_classification]`
- **Registered Agent & Registered Office**: `[PROFILE GAP: registered_agent_and_office]`
- **Principal Business Office**: `[PROFILE GAP: principal_office_address]`
- **Foreign Qualifications (States & Effective Dates)**: `[PROFILE GAP: foreign_qualifications]`

## 2. Governance & Execution Block

- **Governing Instrument**: `[PROFILE GAP: operating_agreement_or_bylaws_date]`
- **Managing Body**: `[PROFILE GAP: board_or_managing_member]`
- **Authorized Signatories**:
  | Signatory Role / Title | Scope of Authority | Written Consent Required Above |
  |---|---|---|
  | `[PROFILE GAP: officer_title]` | Commercial contracts, notices, routine filings | `[PROFILE GAP: consent_threshold]` |
- **Standard Signature Block Style**:
  `[Exact Legal Name], a [Formation Jurisdiction] [Entity Form], by: ____________________, Title: [Authorized Title]`

## 3. Commercial Scope, IP & Insurance Baseline

- **Primary Business Activity**: `[PROFILE GAP: primary_business_activity]`
- **Background IP & Proprietary Assets**: `[PROFILE GAP: background_ip_summary]`
- **Active Insurance Policies**:
  | Coverage Line | Policy Limit (Per Occurrence / Aggregate) | Renewal Date | Standing Doc File |
  |---|---|---|---|
  | Commercial General Liability | `[PROFILE GAP: cgl_limits]` | `[PROFILE GAP: cgl_renewal]` | `profile/standing_docs/...` |
  | Errors & Omissions / Tech E&O | `[PROFILE GAP: eo_limits]` | `[PROFILE GAP: eo_renewal]` | `profile/standing_docs/...` |

## 4. Standing Documents Index (`profile/standing_docs/`)

- **Certificate of Formation / Incorporation**: `[PROFILE GAP: formation_cert_filename]`
- **Operating Agreement / Bylaws**: `[PROFILE GAP: governing_agreement_filename]`
- **Latest Certificate of Good Standing**: `[PROFILE GAP: good_standing_cert_filename]`
- **Standard Rider / Master Terms**: `[PROFILE GAP: standard_rider_filename]`
