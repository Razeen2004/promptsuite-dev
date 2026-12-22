import { parse } from 'csv-parse/sync';
import { query } from '@/lib/db';
import { classify, isEmail, guessFirstName } from './classify';

const clean = (v) => (typeof v === 'string' ? v.trim() : '') || null;
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
const yes = (v) => (v === 'yes' ? true : v === 'no' ? false : null);

// Imports the scraper CSV (best_leads.csv format). Safe to re-run: existing leads are updated, never duplicated,
// and a lead's sending status is never reset by a re-import.
const STATES = /\b(Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\s+\d{5}/;

export async function importLeadsCsv(text, source = 'csv') {
  const rows = parse(text, { columns: true, skip_empty_lines: true, bom: true, relax_column_count: true, trim: true });
  const stats = { rows: rows.length, created: 0, updated: 0, withEmail: 0, noEmail: 0, invalidEmail: 0, noName: 0 };

  for (const r of rows) {
    const name = clean(r.name);
    if (!name) { stats.noName++; continue; }

    let email = clean(r.email)?.toLowerCase() || null;
    if (email && !isEmail(email)) { email = null; stats.invalidEmail++; }
    const reasons = clean(r.reasons) || '';
    const issues = classify(reasons);
    const noWebsite = !clean(r.website);
    if (noWebsite && !issues.includes('no_website')) issues.unshift('no_website');
    const status = email ? 'new' : 'no_email';
    email ? stats.withEmail++ : stats.noEmail++;

    const address = clean(r.address);
    const state = address?.match(STATES)?.[1] || null;
    const dedupe = email || `${name.toLowerCase()}|${(address || '').toLowerCase()}`;

    const res = await query(
      `insert into leads (dedupe_key, name, first_name, email, email_on_own_domain, phone, address, website, domain, category, segment,
         tier, score, lead_type, reasons, issues, rating, reviews, status, source, state, notes)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
       on conflict (dedupe_key) do update set
         name = excluded.name, first_name = excluded.first_name, phone = excluded.phone, address = excluded.address, website = excluded.website,
         domain = excluded.domain, category = excluded.category, segment = excluded.segment, tier = excluded.tier,
         score = excluded.score, lead_type = excluded.lead_type, reasons = excluded.reasons, issues = excluded.issues,
         rating = excluded.rating, reviews = excluded.reviews, state = excluded.state,
         notes = coalesce(leads.notes, excluded.notes), source = case when (leads.source in ('csv','inbound','manual') or leads.source like '%.csv') then excluded.source else leads.source end
       returning (xmax = 0) as inserted`,
      [
        dedupe, name, guessFirstName(email), email, yes(r.email_on_own_domain), clean(r.phone), address,
        clean(r.website), clean(r.domain), clean(r.category), clean(r.segment), clean(r.tier),
        num(r.opportunity_score), clean(r.lead_type), reasons || null, issues, num(r.rating),
        num(r.reviews) == null ? null : Math.round(num(r.reviews)), status, source, state, clean(r.notes),
      ],
    );
    res.rows[0].inserted ? stats.created++ : stats.updated++;
  }
  return stats;
}
