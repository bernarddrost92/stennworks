// Nep-Mollie om de betaalroute lokaal te testen
import http from 'node:http';
const pays = {};
http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  const send = j => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
  if (req.method === 'POST' && req.url === '/payments') {
    const d = JSON.parse(b), id = 'tr_test' + Object.keys(pays).length;
    pays[id] = { id, status: 'open', amount: d.amount, metadata: d.metadata, redirectUrl: d.redirectUrl, _links: { checkout: { href: 'https://mollie.test/checkout/' + id } } };
    return send(pays[id]);
  }
  const m = req.url.match(/^\/payments\/(\w+)$/);
  if (m && pays[m[1]]) return send(pays[m[1]]);
  if (req.url.startsWith('/_pay/')) { const id = req.url.slice(6); pays[id].status = 'paid'; pays[id].method = 'ideal'; return send(pays[id]); }
  res.writeHead(404); res.end('{}');
}).listen(3401);
