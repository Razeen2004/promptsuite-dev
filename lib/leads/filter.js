import { ISSUES } from './classify';

export const STATUS_KEYS = ['new', 'sent', 'replied', 'bounced', 'unsubscribed', 'no_email'];

// Turns the Contacts filters into SQL. The list page and "delete all matching" both use this, so they always agree.
export function leadFilter(sp = {}) {
  const f = {
    status: STATUS_KEYS.includes(sp.status) ? sp.status : '',
    issue: String(sp.issue || '').split(',').filter((i) => ISSUES.includes(i)).join(','),
    q: String(sp.q || '').trim(), list: String(sp.list || ''), state: String(sp.state || ''),
    cat: String(sp.cat || ''), tier: ['A', 'B'].includes(sp.tier) ? sp.tier : '',
  };
  const build = ({ withStatus = true } = {}) => {
    const where = [];
    const values = [];
    const add = (sql, v) => { values.push(v); where.push(sql.replaceAll('?', `$${values.length}`)); };
    if (f.q) add('(l.name ilike ? or l.email ilike ? or l.category ilike ? or l.address ilike ? or l.phone ilike ?)', `%${f.q}%`);
    if (f.issue) add('l.issues @> ?::text[]', f.issue.split(','));
    if (f.list) add('l.source = ?', f.list);
    if (f.state) add('l.state = ?', f.state);
    if (f.cat) add("trim(split_part(l.category, ';', 1)) = ?", f.cat);
    if (f.tier) add('l.tier = ?', f.tier);
    if (withStatus && f.status) add('l.status = ?', f.status);
    return { sql: where.length ? 'where ' + where.join(' and ') : '', values };
  };
  return { f, build };
}
