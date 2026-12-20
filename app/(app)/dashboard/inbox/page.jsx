import { requireUser } from '@/lib/auth/session';
import { query, one } from '@/lib/db';
import { mailboxIdsFor } from '@/lib/access';
import InboxView from '@/components/dashboard/InboxView';

export const metadata = { title: 'Inbox' };
export const dynamic = 'force-dynamic';

const FOLDERS = ['inbox', 'starred', 'sent', 'archive'];

const plain = (m) => m.body_text || (m.html || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export default async function InboxPage({ searchParams }) {
  const sp = await searchParams;
  const me = await requireUser();
  const admin = me.role === 'admin';
  const ids = await mailboxIdsFor(me);
  const folder = FOLDERS.includes(sp.f) ? sp.f : 'inbox';
  const unreadOnly = sp.u === '1';
  const q = String(sp.q || '').trim();

  // Members only see conversations on their own mailboxes; admins see everything (incl. mail to unknown addresses).
  const scope = admin ? 'true' : 'm.mailbox_id = any($1::uuid[])';
  const base = `
    select l.id, l.name, l.email, l.stage, l.starred, l.archived, l.unread,
           lm.subject, lm.created_at, lm.direction, lm.body_text, lm.html,
           exists (select 1 from messages m where m.lead_id = l.id and m.direction = 'in' and ${scope}) as has_in
    from leads l join lateral (
      select * from messages m where m.lead_id = l.id and m.direction <> 'note' and ${scope} order by m.created_at desc limit 1
    ) lm on true`;
  const params = admin ? [] : [ids];
  const { rows: all } = await query(`${base} order by lm.created_at desc limit 300`, params);

  const inF = (t, f) => (f === 'starred' ? t.starred : f === 'archive' ? t.archived : !t.archived && (f === 'inbox' ? t.has_in : !t.has_in));
  const counts = Object.fromEntries(FOLDERS.map((f) => [f, all.filter((t) => inF(t, f)).length]));
  let threads = all.filter((t) => inF(t, folder));
  if (unreadOnly) threads = threads.filter((t) => t.unread);
  if (q) threads = threads.filter((t) => `${t.name} ${t.email} ${t.subject}`.toLowerCase().includes(q.toLowerCase()));
  const unread = all.filter((t) => t.unread && t.has_in && !t.archived).length;

  const cur = threads.find((t) => t.id === sp.t) || threads[0] || null;
  let messages = [], lead = null;
  if (cur) {
    lead = await one('select id, name, email, stage, notes, category, website, phone from leads where id = $1', [cur.id]);
    const r = await query(
      `select m.id, m.direction, m.subject, m.body_text, m.html, m.created_at, m.status, m.from_address, u.name as by
       from messages m left join users u on u.id = m.sent_by
       where m.lead_id = $1 and (${admin ? 'true' : 'm.mailbox_id = any($2::uuid[]) or m.direction = \'note\''}) order by m.created_at`,
      admin ? [cur.id] : [cur.id, ids],
    );
    messages = r.rows.map((m) => ({ ...m, text: plain(m), html: undefined, body_text: undefined }));
    if (cur.unread) await query('update leads set unread = false where id = $1', [cur.id]);
  }

  return (
    <InboxView
      folder={folder} unreadOnly={unreadOnly} q={q} counts={counts} unreadCount={unread}
      threads={threads.map((t) => ({ id: t.id, name: t.name, subject: t.subject, preview: plain(t).slice(0, 110), at: t.created_at, unread: t.unread && t.has_in, starred: t.starred, archived: t.archived, hasIn: t.has_in }))}
      current={cur ? { id: cur.id, subject: cur.subject, starred: cur.starred, archived: cur.archived } : null}
      lead={lead} messages={messages}
    />
  );
}
