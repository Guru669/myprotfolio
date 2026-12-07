import { useEffect, useState } from 'react';
import { profile } from '../../data';
import type { Contribution, Repository } from '../../types';
import { External, Heading } from '../UI';
const thisYear = new Date().getFullYear();
export default function Github() {
  const [year, setYear] = useState(thisYear);
  const [days, setDays] = useState<Contribution[]>([]);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [state, setState] = useState('loading');
  const [repoState, setRepoState] = useState('loading');
  const [retry, setRetry] = useState(0);
  const [repoRetry, setRepoRetry] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    setState('loading');
    setDays([]);
    fetch('/api/contributions?year=' + year, { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const d = await r.json();
        if (!Array.isArray(d.days)) throw Error();
        setDays(d.days);
        setState('ok');
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setState('error');
      });
    return () => ctrl.abort();
  }, [year, retry]);
  useEffect(() => {
    const ctrl = new AbortController();
    setRepoState('loading');
    fetch(
      'https://api.github.com/users/' +
        profile.username +
        '/repos?sort=updated&per_page=6',
      { signal: ctrl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw Error();
        const d = await r.json();
        if (!Array.isArray(d)) throw Error();
        setRepos(d.filter((x: Repository) => !x.private));
        setRepoState('ok');
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setRepoState('error');
      });
    return () => ctrl.abort();
  }, [repoRetry]);
  const first = days[0] ? new Date(days[0].date + 'T00:00:00Z').getUTCDay() : 0;
  return (
    <section id="github" className="section wrap">
      <Heading index="06 / GitHub" title="Work in the open." />
      <div className="github-panel">
        <div className="github-top">
          <External href={profile.github}>@{profile.username}</External>
          <label>
            Year{' '}
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {Array.from({ length: 8 }, (_, i) => thisYear - i).map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
        </div>
        {state === 'loading' ? (
          <p role="status">Loading contributions…</p>
        ) : state === 'error' ? (
          <p role="status">
            Contribution data is unavailable.{' '}
            <button
              className="text-link"
              onClick={() => setRetry((r) => r + 1)}
            >
              Retry
            </button>{' '}
            or visit GitHub.
          </p>
        ) : (
          <>
            <p>
              {days.reduce((n, d) => n + d.contributionCount, 0)} contributions
              in {year}
            </p>
            <div className="heat-scroll">
              <div
                className="heatmap"
                role="group"
                aria-label={'GitHub contributions ' + year}
              >
                {Array.from({ length: first }, (_, i) => (
                  <span key={'blank' + i} />
                ))}
                {days.map((d) => (
                  <button
                    key={d.date}
                    data-level={d.contributionLevel}
                    title={
                      d.date + ': ' + d.contributionCount + ' contributions'
                    }
                    aria-label={
                      d.date + ': ' + d.contributionCount + ' contributions'
                    }
                    onClick={(e) => e.currentTarget.focus()}
                  />
                ))}
              </div>
            </div>
            <small>
              Less ▪ ▪ ▪ ▪ More · Focus a cell to read its date and count.
            </small>
          </>
        )}
        <h3>Public repositories</h3>
        {repoState === 'loading' ? (
          <p role="status">Loading repositories…</p>
        ) : repoState === 'error' ? (
          <p>
            Repository data is unavailable.{' '}
            <button
              onClick={() => setRepoRetry((n) => n + 1)}
              className="text-link"
            >
              Retry
            </button>
          </p>
        ) : repos.length ? (
          <div className="repo-list">
            {repos.map((r) => (
              <div key={r.id}>
                <External href={r.html_url}>{r.name}</External>
                {r.description && <p>{r.description}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p>No public repositories returned.</p>
        )}
      </div>
    </section>
  );
}
