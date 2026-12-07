// Vercel Node function. Never expose the token to the client.
import type { IncomingMessage, ServerResponse } from 'node:http';
export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  const send = (status: number, data: unknown) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };
  const year = Number(
    new URL(req.url || '/', 'http://localhost').searchParams.get('year'),
  );
  const now = new Date();
  if (req.method !== 'GET') return send(405, { error: 'Method not allowed' });
  if (!Number.isInteger(year) || year < 2008 || year > now.getUTCFullYear())
    return send(400, { error: 'Invalid year' });
  if (!process.env.GITHUB_TOKEN)
    return send(503, { error: 'GitHub integration not configured' });
  try {
    const from = year + '-01-01T00:00:00Z';
    const to =
      year === now.getUTCFullYear()
        ? now.toISOString()
        : year + '-12-31T23:59:59Z';
    const r = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.GITHUB_TOKEN,
        'Content-Type': 'application/json',
        'User-Agent': 'guru-portfolio',
      },
      body: JSON.stringify({
        query:
          'query($from:DateTime!,$to:DateTime!){user(login:"guru669"){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}',
        variables: { from, to },
      }),
      signal: AbortSignal.timeout(10000),
    });
    const json = await r.json();
    if (!r.ok || json.errors || !json.data?.user) throw Error();
    const days =
      json.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(
        (w: { contributionDays: unknown[] }) => w.contributionDays,
      );
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
    return send(200, { days });
  } catch {
    return send(502, { error: 'Contribution data unavailable' });
  }
}
