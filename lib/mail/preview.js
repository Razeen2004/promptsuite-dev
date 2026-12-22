// Makes an email's HTML safe to show in a sandboxed iframe: no scripts, links open in a new tab.
const HEAD = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: http: data:; style-src 'unsafe-inline' https:; font-src https: data:"><base target="_blank">`;

export function frameDoc(html) {
  return `<!doctype html>${HEAD}${String(html).replace(/^\s*<!doctype[^>]*>/i, '')}`;
}
