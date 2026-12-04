# Public sources. Titles written by hand; URLs came from live searches/fetches on 2026-12-03.
import json
src = json.load(open('kb/sources_snapshot.json'))
SOURCES = {
 'ppi':   {'title': 'IRDAI Master Circular on Protection of Policyholders\u2019 Interests, 2024 (5 Sep 2024, official PDF)', 'url': src['ppi_irdai']['url'] if 'ppi_irdai' in src else 'https://irdai.gov.in'},
 'ppi2':  {'title': 'Master Circular on Protection of Policyholders\u2019 Interests, 2024 (plain-language summary with text)', 'url': src['ppi_second']['url']},
 'hl':    {'title': 'IRDAI Master Circular on Health Insurance Business, 29 May 2024 (text)', 'url': src['hl_tax']['url']},
 'gt':    {'title': 'Grant Thornton: Regulatory updates in insurance, Apr-Jul 2024', 'url': 'https://www.grantthornton.in/globalassets/1.-member-firms/india/assets/pdfs/regulatory_updates_insurance_april_july_2024.pdf'},
 'ombf':  {'title': 'IRDAI: FAQs on Insurance Ombudsman Rules 2017', 'url': src['omb_faq']['url'] if 'omb_faq' in src else 'https://irdai.gov.in'},
 'ombr':  {'title': 'Insurance Ombudsman Rules, 2017 (India Code)', 'url': src['omb_rules']['url'] if 'omb_rules' in src else 'https://www.indiacode.nic.in'},
 'sec45': {'title': 'Insurance Act 1938, Section 45 (policy not to be called in question)', 'url': src['sec45_text']['url']},
 'sec45i':{'title': 'IRDAI circular: Applicability of Section 45 in various scenarios (28 Oct 2015)', 'url': src['sec45_irdai']['url'] if 'sec45_irdai' in src else 'https://irdai.gov.in'},
 'griev': {'title': 'IRDAI Grievance Redressal System Handbook', 'url': src['grievance']['url'] if 'grievance' in src else 'https://irdai.gov.in'},
 'iii':   {'title': 'Insurance Institute of India: IC-38 Insurance Agents syllabus', 'url': src['iii_syllabus']['url']},
 'iiia':  {'title': 'Insurance Institute of India: IC-38 study material downloads (English, Hindi, Marathi)', 'url': src['iii_agents']['url']},
 'iiil':  {'title': 'Insurance Institute of India: IC-38 Insurance Agents - Life (course book)', 'url': src['iii_ic38_life']['url']},
 'lic':   {'title': 'LIC of India brochure quoting Section 45 as amended in 2015', 'url': src['lic_brochure']['url']},
 'ombc': {'title': 'Council for Insurance Ombudsmen: FAQs (complaints up to Rs 50 lakh, one year limit)', 'url': 'https://www.cioins.co.in/FAQs'},
 'ombam': {'title': 'Insurance Ombudsman (Amendment) Rules 2023, notified 9 Nov 2023 (Gazette copy on cioins.co.in)', 'url': 'https://www.cioins.co.in/notification/Insurance%20Ombudsman%28Amendment%29%20Rules,%202023.pdf'},
}
