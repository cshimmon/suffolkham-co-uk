const LOCAL = new Set(['GB7AL', 'GB7MK']);

const ROW_RE = /<tr><td>(\d+)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g;

function parse(html) {
  const calls = [];
  let m;
  while ((m = ROW_RE.exec(html)) !== null) {
    const rptr = m[6].trim();
    if (!LOCAL.has(rptr)) continue;
    const call = m[8].trim();
    if (!call) continue;
    calls.push({
      nr:    parseInt(m[1]),
      time:  m[3].trim().replace(/\s+/g, ' '),
      sec:   parseFloat(m[4]),
      rptr,
      dmrid: m[7].trim(),
      call,
      ts:    parseInt(m[10]),
      tg:    m[11].trim(),
    });
  }
  return calls;
}

export async function onRequest() {
  try {
    const res = await fetch('http://dvsph-b.dvsph.net/ipsc/_monitor.html', {
      headers: { 'User-Agent': 'SuffolkHam/1.0 (+https://suffolkham.co.uk)' },
      cf: { cacheTtl: 30, cacheEverything: true },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const html = await res.text();
    const calls = parse(html);
    return Response.json(
      { updated: new Date().toISOString(), calls },
      { headers: { 'Cache-Control': 'public, max-age=30' } }
    );
  } catch (e) {
    return Response.json({ error: e.message }, { status: 502 });
  }
}
