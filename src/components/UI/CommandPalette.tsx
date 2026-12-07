import { useState, useEffect, useRef } from 'react';
import { navigation } from '../../data';
import { Dialog } from './index';
const items = [
  ...navigation,
  ['terminal', 'Terminal'],
  ['github', 'GitHub'],
] as const;
export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const matches = items.filter(([id, label]) =>
    (id + ' ' + label).toLowerCase().includes(q.toLowerCase()),
  );
  useEffect(() => {
    ref.current?.focus();
  }, []);
  function go(id: string) {
    onClose();
    window.location.hash = id;
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      el?.setAttribute('tabindex', '-1');
      el?.focus({ preventScroll: true });
    });
  }
  return (
    <Dialog title="Go to section" onClose={onClose}>
      <input
        ref={ref}
        aria-label="Search sections"
        placeholder="Search sections…"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(matches.length - 1, a + 1));
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
          }
          if (e.key === 'Enter' && matches[active]) {
            e.preventDefault();
            go(matches[active][0]);
          }
        }}
      />
      <div className="palette-list">
        {matches.length ? (
          matches.map(([id, label], i) => (
            <button
              key={id}
              className={i === active ? 'selected' : ''}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(id)}
            >
              {label}
              <span>↵</span>
            </button>
          ))
        ) : (
          <p>No matching sections.</p>
        )}
      </div>
      <small>↑ ↓ Navigate · Enter Select · Esc Close</small>
    </Dialog>
  );
}
