'use client';
import { useState } from 'react';
import { TEMPLATES } from '@/lib/dashboard-data';

const SWATCHES = [['#BCA5F5', 'Lavender'], ['#7FB2F5', 'Blue'], ['#7FD1B0', 'Mint'], ['#E8BE7F', 'Amber'], ['#F29BB8', 'Rose']];
const FONTS = [['serif', 'Serif'], ['sans', 'Sans']];
const SHAPES = [['pill', 'Rounded'], ['square', 'Square']];
const ANIMS = [['orbit', 'Orbit'], ['pulse', 'Pulse'], ['shine', 'Shine'], ['none', 'None']];

function Opts({ list, cur, set }) {
  return list.map(([k, label]) => (
    <button key={k} type="button" className={`tg${k === cur ? ' on' : ''}`} onClick={() => set(k)} style={{ cursor: 'pointer', padding: '6px 14px' }}>{label}</button>
  ));
}

export default function TemplatesView() {
  const [tid, setTid] = useState(0);
  const [accent, setAccent] = useState('#BCA5F5');
  const [font, setFont] = useState('serif');
  const [shape, setShape] = useState('pill');
  const [anim, setAnim] = useState('orbit');
  const t = TEMPLATES[tid];
  const radius = shape === 'pill' ? '999px' : '8px';
  const pv = {
    font: font === 'serif' ? "var(--f-serif),'Instrument Serif',Georgia,serif" : "var(--f-sans),Inter,system-ui,sans-serif",
    logo: anim === 'orbit' ? 'spin 7s linear infinite' : 'none',
    ring: anim === 'orbit' ? 'ringout 1.9s ease-out infinite' : 'none',
    btn: anim === 'pulse' ? 'pls 1.8s ease-in-out infinite' : 'none',
    shine: anim === 'shine' ? 'shn 2.4s ease-in-out infinite' : 'none',
  };

  return (
    <div className="vw" style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start' }}>
      <div style={{ flex: '0 0 230px', width: 230, maxWidth: '100%', display: 'grid', gap: 12 }}>
        <button type="button" className="bt p">+ New template</button>
        {TEMPLATES.map((x, i) => (
          <button key={x.name} type="button" onClick={() => setTid(i)} style={{ textAlign: 'left', cursor: 'pointer', border: `1px solid ${i === tid ? 'rgba(188,165,245,.55)' : '#24242D'}`, background: i === tid ? '#19191F' : '#121216', borderRadius: 12, padding: 18, display: 'grid', gap: 4, color: 'inherit' }}>
            <b style={{ fontWeight: 500 }}>{x.name}</b><span className="sub">{x.sub}</span>
          </button>
        ))}
      </div>

      <div style={{ flex: '1 1 320px', maxWidth: 380, display: 'grid', gap: 24 }}>
        <div className="cd" style={{ padding: 28, display: 'grid', gap: 20 }}>
          <div style={{ fontWeight: 500, fontSize: 16 }}>Template</div>
          <label className="fl">Subject<input key={tid + 's'} className="inp" type="text" defaultValue={t.subject} /></label>
          <label className="fl">Message<textarea key={tid + 'b'} className="inp" rows={8} defaultValue={t.body} /></label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><span className="tg on">{'{first_name}'}</span><span className="tg on">{'{company}'}</span><span className="tg">{'{website}'}</span></div>
        </div>
        <div className="cd" style={{ padding: 28, display: 'grid', gap: 22 }}>
          <div style={{ fontWeight: 500, fontSize: 16 }}>Email theme</div>
          <div className="fl"><span>Accent colour</span>
            <div style={{ display: 'flex', gap: 10 }}>
              {SWATCHES.map(([c, label]) => (
                <button key={c} type="button" aria-label={label} onClick={() => setAccent(c)} style={{ width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', background: c, border: `2px solid ${c === accent ? '#F2F0F5' : 'transparent'}`, outline: '1px solid #33333f', outlineOffset: 2 }} />
              ))}
            </div>
          </div>
          <div className="fl"><span>Headline font</span><div style={{ display: 'flex', gap: 8 }}><Opts list={FONTS} cur={font} set={setFont} /></div></div>
          <div className="fl"><span>Button</span><div style={{ display: 'flex', gap: 8 }}><Opts list={SHAPES} cur={shape} set={setShape} /></div></div>
          <div className="fl"><span>Animation</span><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Opts list={ANIMS} cur={anim} set={setAnim} /></div></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#c9c7d1' }}><span className="tgl" />Show logo at the top</div>
          <button type="button" className="bt p" style={{ justifySelf: 'start' }}>Save theme</button>
        </div>
      </div>

      <div style={{ flex: '1 1 380px', minWidth: 0, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><div className="mo">Live preview</div><span className="tg">Plays in Apple Mail, iOS and most apps</span></div>
        <div style={{ background: '#0c0c0f', border: '1px solid #24242D', borderRadius: 16, padding: '40px 36px', maxWidth: 560, display: 'grid', gap: 26, justifyItems: 'start' }}>
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style={{ overflow: 'visible' }}>
            <circle cx="32" cy="32" r="26" fill="none" stroke="#4a4a5a" strokeWidth=".8" />
            <g style={{ transformBox: 'view-box', transformOrigin: '50% 50%', animation: pv.logo }}>
              <path d="M15.3 12.1 A26 26 0 0 1 51.9 15.3" fill="none" stroke={accent} strokeOpacity=".55" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)" />
              <path d="M48.7 51.9 A26 26 0 0 1 12.1 48.7" fill="none" stroke={accent} strokeOpacity=".55" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)" />
              <circle cx="51.9" cy="15.3" r="6.5" fill={accent} /><circle cx="12.1" cy="48.7" r="6.5" fill={accent} />
            </g>
            <circle cx="32" cy="32" r="3.2" fill="#E9E0FF" />
          </svg>
          <div className="mo">PromptSuite</div>
          <h3 style={{ margin: 0, fontFamily: pv.font, fontWeight: 400, fontSize: 38, lineHeight: 1.1, letterSpacing: '-.01em', color: '#F2F0F5' }}>{t.h1} <em style={{ color: accent }}>{t.h2}</em></h3>
          <div style={{ color: '#b4b2bd', fontSize: 15.5, lineHeight: 1.7 }}><p style={{ margin: '0 0 14px' }}>{t.p1}</p><p style={{ margin: 0 }}>{t.p2}</p></div>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ position: 'absolute', inset: 0, borderRadius: radius, border: `2px solid ${accent}`, animation: pv.ring, pointerEvents: 'none' }} />
            <span style={{ position: 'relative', display: 'inline-block', overflow: 'hidden', borderRadius: radius, background: accent, color: '#09090B', padding: '15px 30px', fontWeight: 500, animation: pv.btn }}>
              {t.cta}
              <span style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '36%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent)', animation: pv.shine }} />
            </span>
          </span>
          <div style={{ color: '#96949F', fontSize: 14 }}>Razeen<br />PromptSuite</div>
          <div style={{ borderTop: '1px solid #24242D', paddingTop: 18, color: '#6f6d79', fontSize: 12, width: '100%' }}>You received this because your business is listed publicly. <u>Unsubscribe</u></div>
        </div>
        <p style={{ margin: 0, color: '#6f6d79', fontSize: 12.5, maxWidth: 560 }}>Gmail and Outlook strip CSS animation, so those inboxes show the same email without movement. Everyone still sees a clean, on-brand email.</p>
      </div>
    </div>
  );
}
