import { useState, useRef, useEffect, type FormEvent } from 'react';
import { profile, roles, skills, projects } from '../../data';
import { Heading } from '../UI';
const commands = [
  'help',
  'about',
  'skills',
  'projects',
  'education',
  'github',
  'contact',
  'clear',
];
const output: Record<string, string> = {
  help: 'Commands: ' + commands.join(', '),
  about: profile.bio + '\n' + roles.join(' / '),
  skills: skills.map((s) => s.name).join(' · '),
  projects: projects.map((p) => p.title + ': ' + p.description).join('\n'),
  education:
    profile.school +
    '\n' +
    profile.department +
    '\nExpected graduation: ' +
    profile.graduation,
  github: profile.github,
  contact: profile.email,
};
export default function Terminal() {
  const [lines, setLines] = useState<string[]>([
    'Welcome. Type help to explore.',
  ]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);
  function run(raw: string) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    setHistory((h) => [...h, raw]);
    setCursor(history.length + 1);
    setValue('');
    if (cmd === 'clear') setLines([]);
    else
      setLines((l) => [
        ...l,
        '$ ' + raw,
        output[cmd] ?? 'Unknown command: ' + cmd + '. Try help.',
      ]);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    run(value);
  }
  return (
    <section id="terminal" className="section wrap">
      <Heading
        index="05 / Interactive terminal"
        title="Talk to the portfolio."
      />
      <div className="terminal">
        <div className="terminal-bar">
          <i />
          <i />
          <i />
          <span>guru@developer-universe</span>
          <small>Local simulation</small>
        </div>
        <div
          ref={log}
          className="terminal-log"
          role="log"
          aria-live="polite"
          tabIndex={0}
        >
          {lines.map((l, i) => (
            <div key={i} className={l.startsWith('$') ? 'command' : ''}>
              {l}
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="terminal-input">
          <span>$</span>
          <input
            ref={input}
            aria-label="Terminal command"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                const n = Math.max(0, cursor - 1);
                setCursor(n);
                setValue(history[n] || '');
              }
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                const n = Math.min(history.length, cursor + 1);
                setCursor(n);
                setValue(history[n] || '');
              }
            }}
            autoComplete="off"
            spellCheck={false}
            placeholder="Type a command…"
          />
          <button type="submit">Run</button>
        </form>
        <div className="terminal-shortcuts">
          {commands.map((c) => (
            <button
              key={c}
              onClick={() => {
                run(c);
                input.current?.focus();
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
