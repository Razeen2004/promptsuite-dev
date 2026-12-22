import { requireUser } from '@/lib/auth/session';
import { query, one } from '@/lib/db';
import { mailboxIdsFor } from '@/lib/access';
import { comboLabel } from '@/lib/mail/templates';
import { frameDoc } from '@/lib/mail/preview';
import InboxView from '@/components/dashboard/InboxView';
import LiveRefresh from '@/components/dashboard/LiveRefresh';

export const metadata = { title: 'Inbox' };
export const dynamic = 'force-dynamic';

const FOLDERS = ['inbox', 'sent', 'starred', 'archive'];

const plain = (m) => m.body_text || (m.html || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const templateName = (key) => (!key ? null : key === 'custom-design' ? 'Custom · PromptSuite design' : key === 'custom-plain' ? 'Custom · plain' : `Template · ${comboLabel(key)}`);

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
  const { rows: all } = await query(
    `select l.id, l.name, l.email, l.stage, l.starred, l.archived, l.unread,
            lm.subject, lm.created_at, lm.direction, lm.status as msg_status, lm.body_text,
            case when lm.body_text is null then lm.html end as html,
            exists (select 1 from messages m where m.lead_id = l.id and m.direction = 'in' and ${scope}) as has_in,
            exists (select 1 from messages m where m.lead_id = l.id and m.direction = 'out' and ${scope}) as has_out
     from leads l join lateral (
       select * from messages m where m.lead_id = l.id and m.direction <> 'note' and ${scope} order by m.created_at desc limit 1
     ) lm on true order by lm.created_at desc limit 500`,
    admin ? [] : [ids],
  );

  const inF = (t, f) => (f === 'starred' ? t.starred : f === 'archive' ? t.archived : !t.archived && (f === 'inbox' ? t.has_in : t.has_out));
  const counts = Object.fromEntries(FOLDERS.map((f) => [f, all.filter((t) => inF(t, f)).length]));
  let threads = all.filter((t) => inF(t, folder));
  if (unreadOnly) threads = threads.filter((t) => t.unread);
  if (q) threads = threads.filter((t) => `${t.name} ${t.email} ${t.subject}`.toLowerCase().includes(q.toLowerCase()));

  // The open conversation is only ever the one in the URL, so new mail can't swap it while someone is typing.
  const cur = all.find((t) => t.id === sp.t) || null;
  let messages = [], lead = null;
  if (cur) {
    lead = await one('select id, name, email, stage, notes, category, website, phone, address, tier, score, rating, reviews, reasons, status from leads where id = $1', [cur.id]);
    const r = await query(
      `select m.id, m.direction, m.subject, m.body_text, m.html, m.created_at, m.status, m.from_address, m.to_address, m.template_key, u.name as by
       from messages m left join users u on u.id = m.sent_by
       where m.lead_id = $1 and (${admin ? 'true' : "m.mailbox_id = any($2::uuid[]) or m.direction = 'note'"}) order by m.created_at`,
      admin ? [cur.id] : [cur.id, ids],
    );
    messages = r.rows.map((m) => ({
      id: m.id, direction: m.direction, subject: m.subject, status: m.status, by: m.by,
      from: m.from_address, to: m.to_address, at: new Date(m.created_at).toISOString(),
      text: plain(m), doc: m.direction !== 'note' && m.html ? frameDoc(m.html) : null,
      template: templateName(m.template_key),
    }));
  }

  const { rows: boxes } = await query('select id, address, display_name from mailboxes where id = any($1::uuid[]) order by address', [ids]);

  // "Write email" from a contact opens the new-email window already filled in.
  const prefill = /^[0-9a-f-]{36}$/i.test(sp.compose || '') ? await one('select name, email from leads where id = $1 and email is not null', [sp.compose]) : null;

  return (
    <>
      <InboxView
        folder={folder} unreadOnly={unreadOnly} q={q} counts={counts} boxes={boxes}
        threads={threads.map((t) => ({ id: t.id, name: t.name, subject: t.subject, preview: (t.direction === 'out' ? 'You: ' : '') + plain(t).slice(0, 110), at: new Date(t.created_at).toISOString(), unread: t.unread && t.has_in, starred: t.starred, status: t.msg_status }))}
        current={cur ? { id: cur.id, subject: cur.subject, starred: cur.starred, archived: cur.archived, unread: cur.unread } : null}
        lead={lead ? { ...lead, rating: lead.rating == null ? null : Number(lead.rating) } : null}
        messages={messages}
        live={<LiveRefresh every={5000} />}
        prefill={prefill}
      />
    </>
  );
}
