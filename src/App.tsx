import {
  useState,
  useEffect,
  useRef,
  useCallback,
  lazy,
  Suspense,
  type ReactNode,
} from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Github,
  Mail,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Copy,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { profile, projects, groups, roles } from './data';
import type { Project } from './types';
import { Dialog } from './components/UI';
import Terminal from './components/Terminal';
import GithubSection from './components/Github';
import CommandPalette from './components/UI/CommandPalette';
const Computer = lazy(() => import('./components/CRTComputer'));
const links = [
  ['home', 'Home'],
  ['about', 'About'],
  ['skills', 'Capabilities'],
  ['projects', 'Selected work'],
  ['journey', 'Education'],
  ['terminal', 'Terminal'],
  ['github', 'GitHub'],
  ['contact', 'Contact'],
] as const;
const panels = [
  {
    word: 'BUILD',
    label: '01 / Full-stack',
    copy: 'I build web applications with Python and JavaScript, connecting thoughtful interfaces to reliable APIs and databases.',
    tech: 'PYTHON / REACT / FASTAPI / NODE.JS',
  },
  {
    word: 'OPEN',
    label: '02 / Web engineering',
    copy: 'From React interfaces to Express services, I enjoy turning a problem into a complete working system.',
    tech: 'REACT / TYPESCRIPT / EXPRESS / MONGODB',
  },
  {
    word: 'LEARN',
    label: '03 / Data & ML',
    copy: 'I explore practical machine learning, data analysis and model workflows through MyML Studio and hands-on experimentation.',
    tech: 'PYTHON / SCIKIT-LEARN / MYSQL',
  },
  {
    word: 'SHIP',
    label: '04 / Tools & practice',
    copy: 'I build, test and refine projects while developing my skills as a Computer Science and Engineering student.',
    tech: 'GIT / GITHUB / VS CODE / VITE',
  },
];
function useReduced() {
  const [r, set] = useState(false);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => set(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return r;
}
function Decode({
  text,
  className = '',
  delay = 0,
  instant = false,
}: {
  text: string;
  className?: string;
  delay?: number;
  instant?: boolean;
}) {
  const el = useRef<HTMLSpanElement>(null);
  const [value, set] = useState(text);
  const reduced = useReduced();
  useEffect(() => {
    if (instant || reduced) {
      set(text);
      return;
    }
    let frame = 0,
      timer = 0,
      done = false;
    const run = () => {
      if (done) return;
      done = true;
      timer = window.setTimeout(() => {
        const start = performance.now();
        const step = (t: number) => {
          const elapsed = t - start;
          set(
            [...text]
              .map((c, i) =>
                c === ' '
                  ? c
                  : elapsed > i * 24 + 200
                    ? c
                    : elapsed < i * 24
                      ? c
                      : Math.random() > 0.5
                        ? '1'
                        : '0',
              )
              .join(''),
          );
          if (elapsed < text.length * 24 + 200)
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      }, delay);
    };
    const ob = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          run();
          ob.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    if (el.current) ob.observe(el.current);
    return () => {
      ob.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [text, delay, instant, reduced]);
  return (
    <span ref={el} className={'decode ' + className} aria-label={text}>
      <span aria-hidden="true">{value}</span>
    </span>
  );
}
function Boot({ show }: { show: boolean }) {
  const [txt, set] = useState('');
  useEffect(() => {
    if (!show) {
      set('');
      return;
    }
    const full = '> booting guru.dev...\n> loading portfolio...\n> ready.';
    let i = 0;
    const t = window.setInterval(() => {
      set(full.slice(0, ++i));
      if (i >= full.length) clearInterval(t);
    }, 34);
    return () => clearInterval(t);
  }, [show]);
  return (
    <div className="boot-screen" aria-hidden="true">
      {txt}
      <span className="boot-caret">_</span>
    </div>
  );
}
type Phase = 'loading' | 'idle' | 'dive' | 'inside' | 'return';
function Intro({
  phase,
  setPhase,
  reduced,
  go,
}: {
  phase: Phase;
  setPhase: (p: Phase) => void;
  reduced: boolean;
  go: (id: string) => void;
}) {
  const [pct, setPct] = useState(0),
    [ready, setReady] = useState(false);
  const video = useRef<HTMLVideoElement>(null),
    transition = useRef<HTMLVideoElement>(null);
  const [filmPaused, setFilmPaused] = useState(false);
  const [closing, setClosing] = useState(false);
  const pending = useRef(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  useEffect(() => {
    if (phase !== 'loading') return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      setPct(Math.min(100, Math.round((t - start) / 23)));
      if (t - start < 2700) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const end = window.setTimeout(() => setPhase('idle'), reduced ? 200 : 3400);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(end);
    };
  }, [phase, reduced, setPhase]);
  const finish = useCallback(() => {
    setClosing(false);
    setPhase('inside');
  }, [setPhase]);
  useEffect(() => {
    if (
      phase !== 'idle' ||
      reduced ||
      filmPaused ||
      matchMedia('(max-width:990px) and (pointer:coarse)').matches
    )
      return;
    const t = window.setTimeout(() => setPhase('dive'), 4300);
    return () => clearTimeout(t);
  }, [phase, reduced, filmPaused, setPhase]);
  useEffect(() => {
    if (phase !== 'dive' && phase !== 'return') {
      setClosing(false);
      return;
    }
    if (reduced) {
      setPhase(phase === 'dive' ? 'inside' : 'idle');
      return;
    }
    const v = transition.current;
    if (!v) {
      finish();
      return;
    }
    let active = true;
    const backward = phase === 'return';
    const complete = () => {
      if (!active) return;
      setClosing(false);
      setPhase(backward ? 'idle' : 'inside');
    };
    const fail = () => {
      if (active) {
        setClosing(true);
        pending.current = window.setTimeout(complete, 500);
      }
    };
    const start = () => {
      if (!active) return;
      try {
        v.currentTime = backward ? 1 : 0;
        v.playbackRate = backward ? 1.4 : 1;
        void v.play().catch(fail);
      } catch {
        fail();
      }
    };
    const onTime = () => {
      if (v.duration - v.currentTime < 0.65) setClosing(true);
    };
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('ended', complete);
    v.addEventListener('error', fail);
    if (v.readyState >= 1) start();
    else v.addEventListener('loadedmetadata', start, { once: true });
    const timeout = window.setTimeout(complete, backward ? 5200 : 8200);
    return () => {
      active = false;
      clearTimeout(timeout);
      clearTimeout(pending.current);
      v.removeEventListener('loadedmetadata', start);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('ended', complete);
      v.removeEventListener('error', fail);
      v.pause();
    };
  }, [phase, reduced, setPhase, finish]);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (phase === 'idle' && !reduced && !filmPaused) {
      void v.play().catch(() => {});
    } else v.pause();
  }, [phase, reduced, filmPaused]);
  useEffect(() => {
    if (phase !== 'idle' && phase !== 'dive') return;
    let sy = 0;
    const wheel = (e: WheelEvent) => {
      if (e.deltaY > 12) {
        if (phaseRef.current === 'idle') setPhase(reduced ? 'inside' : 'dive');
        else if ((transition.current?.currentTime ?? 0) > 3.2) finish();
      }
    };
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('button,a,input,textarea')) return;
      if (
        phaseRef.current === 'idle' &&
        ['Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key)
      ) {
        e.preventDefault();
        setPhase(reduced ? 'inside' : 'dive');
      }
    };
    const start = (e: TouchEvent) => {
      sy = e.touches[0].clientY;
    };
    const end = (e: TouchEvent) => {
      if (phaseRef.current === 'idle' && sy - e.changedTouches[0].clientY > 45)
        setPhase(reduced ? 'inside' : 'dive');
    };
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('keydown', key);
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchend', end, { passive: true });
    return () => {
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchend', end);
    };
  }, [phase, reduced, setPhase, finish]);
  if (phase === 'inside') return null;
  const busy = phase === 'dive' || phase === 'return';
  return (
    <>
      <section
        id="home"
        className={'intro ' + phase + (closing ? ' closing' : '')}
        aria-label="Portfolio introduction"
      >
        <div className="workshop">
          <img src="/crt/poster.webp" alt="" fetchPriority="high" />
          {!reduced && (
            <video
              ref={video}
              src="/crt/loop.mp4"
              poster="/crt/poster.webp"
              muted
              loop
              playsInline
              preload="auto"
              onCanPlay={() => setReady(true)}
              className={ready ? 'ready' : ''}
            />
          )}
        </div>
        <div className="intro-shade" />
        <div className="grain" />
        {!busy && <Boot show={phase === 'idle' && !reduced} />}
        {phase === 'idle' && (
          <button
            className="hero-hit"
            aria-label="Enter from workshop"
            onClick={() => setPhase(reduced ? 'inside' : 'dive')}
          />
        )}
        {busy && !reduced && (
          <div className="transition-film" key={phase}>
            <video
              ref={transition}
              src={phase === 'return' ? '/crt/return.mp4' : '/crt/dive.mp4'}
              muted
              playsInline
              preload="auto"
            />
            <div className="transition-shade" />
          </div>
        )}
        <div className="intro-content">
          <div className="intro-topline">
            / PERSONAL PORTFOLIO <span>2028 / CSE</span>
          </div>
          <h1 aria-label="Guru Prasanth">
            <span>
              <Decode text="GURU" delay={140} instant={phase === 'loading'} />
            </span>
            <span>
              <Decode
                text="PRASANTH"
                delay={260}
                instant={phase === 'loading'}
              />
            </span>
          </h1>
        </div>
        {busy && (
          <button className="transition-skip" onClick={() => go('about')}>
            SKIP TRANSITION <ArrowRight size={16} />
          </button>
        )}
        <div className="intro-bottom">
          <div className="intro-actions">
            <button
              className="enter-button"
              disabled={busy || phase === 'loading'}
              onClick={() => setPhase(reduced ? 'inside' : 'dive')}
            >
              <Decode text="ENTER PORTFOLIO" />
              <ArrowRight size={20} />
            </button>
            <button className="plain-link" onClick={() => go('about')}>
              SKIP INTRO <ArrowRight size={14} />
            </button>
            {!reduced && !busy && (
              <button
                className="film-toggle"
                aria-label={filmPaused ? 'Play intro film' : 'Pause intro film'}
                onClick={() => setFilmPaused((p) => !p)}
              >
                {filmPaused ? <Play size={15} /> : <Pause size={15} />}
              </button>
            )}
          </div>
          <p>
            <Decode text="SOFTWARE DEVELOPER." />
            <br />
            <Decode text="PYTHON / FULL-STACK / DATA." />
            <br />
            <Decode text="AVAILABLE FOR OPPORTUNITIES." />
          </p>
        </div>
      </section>
      {phase === 'loading' && (
        <div className="loader" role="status" aria-label="Loading portfolio">
          <div className="loader-inner">
            <div className="loader-head">
              <strong>GURU.DEV</strong>
              <strong>{pct}%</strong>
            </div>
            <div className="loader-bars">
              {Array.from({ length: 25 }, (_, i) => (
                <i key={i} className={pct > i * 4 ? 'lit' : ''} />
              ))}
            </div>
            <p>BOOTING PORTFOLIO ...</p>
            <button onClick={() => go('about')}>
              SKIP LOADING <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
function Capabilities({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0),
    [mobile, setMobile] = useState(false);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = root.current;
        if (el) {
          const enhanced = matchMedia(
            '(min-width:360px) and (max-width:990px) and (min-height:760px) and (orientation:portrait) and (prefers-reduced-motion:no-preference)',
          ).matches;
          setMobile(enhanced);
          let value = 0;
          if (enhanced) {
            value =
              -el.getBoundingClientRect().top /
              (el.clientHeight / 4 || innerHeight);
          } else if (innerWidth > 990) {
            value = -el.getBoundingClientRect().top / innerHeight;
          } else {
            const cards = Array.from(
              el.querySelectorAll<HTMLElement>('.capability-panel'),
            );
            const line = innerHeight * 0.55;
            const i = cards.findIndex(
              (c) => c.getBoundingClientRect().bottom > line,
            );
            value =
              i < 0
                ? 3.99
                : Math.max(
                    0,
                    i +
                      Math.max(
                        0,
                        Math.min(
                          0.98,
                          (line - cards[i].getBoundingClientRect().top) /
                            Math.max(1, cards[i].clientHeight),
                        ),
                      ),
                  );
          }
          setProgress(Math.max(0, Math.min(3.99, value)));
        }
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    m.addEventListener('change', update);
    update();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      m.removeEventListener('change', update);
      cancelAnimationFrame(raf);
    };
  }, []);
  const active = Math.min(3, Math.floor(progress + 0.15));
  const base = Math.floor(progress),
    f = Math.max(0, Math.min(1, (progress - base - 0.18) / 0.64)),
    offset = Math.min(3, base + f * f * (3 - 2 * f));
  return (
    <section
      id="skills"
      className={'capabilities ' + (mobile ? 'mobile-enhanced' : '')}
      ref={root}
    >
      <div className="computer-sticky">
        <div className="crt-texture" />
        <div className="computer-label">
          <span>GURU.DEV / SYSTEM_0{active + 1}</span>
          <span>● ONLINE</span>
        </div>
        <Suspense
          fallback={<div className="computer-fallback">LOADING SYSTEM...</div>}
        >
          <Computer progress={progress} active={active} reduced={reduced} />
        </Suspense>
        <div className="computer-status">
          <span>PROCESS / 0{active + 1}</span>
          <span>{panels[active].tech}</span>
        </div>
      </div>
      <div
        className="panel-stack"
        style={{ '--panel-offset': offset } as React.CSSProperties}
      >
        {panels.map((p, i) => (
          <article
            key={p.word}
            id={'panel-' + i}
            className={'capability-panel panel-' + i}
            inert={mobile && i !== active ? true : undefined}
          >
            <div className="panel-head">
              <span>/ CAPABILITIES</span>
              <div className="slashes">
                {panels.map((_, j) => (
                  <i key={j} className={j <= i ? 'filled' : ''} />
                ))}
              </div>
            </div>
            <div className="panel-content">
              <div className="panel-number">{p.label}</div>
              <h2>
                <Decode text={p.word} />
              </h2>
              <p>{p.copy}</p>
              <div className="tech-line">{p.tech}</div>
            </div>
            <a
              className="panel-next"
              href={i === 3 ? '#projects' : '#panel-' + (i + 1)}
              onClick={(e) => {
                if (mobile && i < 3 && root.current) {
                  e.preventDefault();
                  window.scrollTo({
                    top:
                      window.scrollY +
                      root.current.getBoundingClientRect().top +
                      (i + 1) * (root.current.clientHeight / 4 || innerHeight),
                    behavior: reduced ? 'instant' : 'smooth',
                  });
                }
              }}
            >
              SCROLL DOWN <ArrowDown size={17} />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
function Work() {
  const [selected, setSelected] = useState(1),
    [project, setProject] = useState<Project | null>(null),
    [dir, setDir] = useState(1);
  const slider = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, scroll: 0, moved: false });
  const last = useRef(0);
  const [offset, setOffset] = useState(1);
  const go = (i: number) => {
    const el = slider.current;
    if (!el) return;
    const n = Math.max(0, Math.min(projects.length - 1, i));
    const card = el.children[n] as HTMLElement;
    el.scrollTo({
      left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2,
      behavior: matchMedia(
        '(prefers-reduced-motion: reduce), (pointer: coarse)',
      ).matches
        ? 'instant'
        : 'smooth',
    });
  };
  useEffect(() => {
    const el = slider.current;
    if (!el) return;
    const card = el.children[1] as HTMLElement;
    el.scrollLeft = card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2;
    let y = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      if (Math.abs(now - y) > 4) {
        setDir(now > y ? 1 : -1);
        y = now;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const wheel = (e: WheelEvent) => {
      if (
        matchMedia('(pointer: coarse)').matches ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        Math.abs(e.deltaY) < 4
      )
        return;
      const n = e.deltaY > 0 ? 1 : -1;
      const index = Number(el.dataset.index || '0');
      if (index + n < 0 || index + n >= projects.length) return;
      e.preventDefault();
      if (performance.now() - last.current < 500) return;
      last.current = performance.now();
      go(index + n);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      window.removeEventListener('scroll', onScroll);
      el.removeEventListener('wheel', wheel);
    };
  }, []);
  const onScroll = () => {
    const el = slider.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    const cards = Array.from(el.children) as HTMLElement[];
    const centers = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
    const step = centers[1] - centers[0];
    const at = (center - centers[0]) / step;
    setOffset(at);
    setSelected(Math.max(0, Math.min(projects.length - 1, Math.round(at))));
  };
  return (
    <section id="projects" className="work-section">
      <div className="section-top">
        <span>/ 02 SELECTED WORK</span>
        <span>
          {String(projects.length).padStart(2, '0')} PROJECTS / SOURCE AVAILABLE
        </span>
      </div>
      <h2>
        <Decode text="SOURCE FILES" />
      </h2>
      <div className="marquee" aria-hidden="true">
        <div className={dir < 0 ? 'reverse' : ''}>
          {Array.from({ length: 2 }, (_, i) => (
            <span key={i}>
              COMPLAINT HUB / TOWER CAR WAGON / MYML STUDIO / PATEX / ADB
              STUDENT PORTFOLIO / OPEN SOURCE /{' '}
            </span>
          ))}
        </div>
      </div>
      <div className="carousel-area">
        <div
          className="poster-track"
          ref={slider}
          data-index={selected}
          onScroll={onScroll}
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse') return;
            drag.current = {
              x: e.clientX,
              scroll: e.currentTarget.scrollLeft,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse' || !(e.buttons & 1)) return;
            const d = e.clientX - drag.current.x;
            if (Math.abs(d) > 8) {
              drag.current.moved = true;
              e.currentTarget.scrollLeft = drag.current.scroll - d;
            }
          }}
          onPointerUp={() => {
            if (drag.current.moved) go(selected);
          }}
        >
          {projects.map((p, i) => {
            const d = Math.max(-1.4, Math.min(1.4, i - offset));
            return (
              <div className="poster-cell" key={p.id}>
                <button
                  className="poster"
                  style={
                    {
                      '--card-scale': Math.max(0.64, 1 - Math.abs(d) * 0.22),
                      '--card-rot': d * 25,
                    } as React.CSSProperties
                  }
                  onClick={() => {
                    if (drag.current.moved) {
                      drag.current.moved = false;
                      return;
                    }
                    if (selected !== i) go(i);
                    else setProject(p);
                  }}
                  aria-label={'View ' + p.title}
                >
                  <img
                    src={p.screenshot || '/' + p.id + '.svg'}
                    alt={p.title + ' frontend screenshot'}
                    loading="lazy"
                    draggable={false}
                  />
                  <div className="poster-title">
                    <span>0{i + 1} / PROJECT</span>
                    <strong>{p.title}</strong>
                    <ArrowUpRight size={24} />
                  </div>
                </button>
                <div
                  className={
                    'poster-meta ' + (selected === i ? 'selected' : '')
                  }
                >
                  <span>{p.title}</span>
                  <span>
                    VIEW FILE <ArrowUpRight size={14} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="carousel-controls">
          <button
            onClick={() => go(selected - 1)}
            disabled={selected === 0}
            aria-label="Previous project"
          >
            <ChevronLeft />
          </button>
          <span>
            0{selected + 1} / 0{projects.length}
          </span>
          <button
            onClick={() => go(selected + 1)}
            disabled={selected === projects.length - 1}
            aria-label="Next project"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="project-index-list">
        {projects.map((p, i) => (
          <article key={p.id}>
            <span>0{i + 1}</span>
            <div>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              {p.visibility && <p className="fine-print">{p.visibility}</p>}
              <div className="tags">
                {p.technologies.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <button className="plain-link" onClick={() => setProject(p)}>
              DETAILS <ArrowUpRight size={16} />
            </button>
          </article>
        ))}
      </div>
      {project && (
        <Dialog title={project.title} onClose={() => setProject(null)}>
          <img
            className="detail-art"
            src={project.screenshot || '/' + project.id + '.svg'}
            alt={project.title + ' interface'}
          />
          <p className="fine-print">
            Public frontend screenshot. Any figures shown are example interface
            data, not measured outcomes.
          </p>
          {project.visibility && (
            <p className="fine-print">{project.visibility}</p>
          )}
          <p>{project.description}</p>
          <p>{project.detail}</p>
          <div className="tags">
            {project.technologies.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="plain-link"
            >
              <Github size={16} /> SOURCE REPOSITORY <ArrowUpRight size={16} />
            </a>
          )}
        </Dialog>
      )}
    </section>
  );
}
function Contact() {
  const [copied, setCopied] = useState('');
  return (
    <section className="contact-section section-wrap" id="contact">
      <div className="section-top">
        <span>/ 06 CONTACT</span>
        <span>TRANSMISSION OPEN</span>
      </div>
      <h2>
        <Decode text="LET'S BUILD." />
      </h2>
      <p>
        Open to software development opportunities and conversations about
        useful products.
      </p>
      <div className="contact-actions">
        <a className="enter-button" href={'mailto:' + profile.email}>
          <Mail size={18} /> {profile.email} <ArrowUpRight size={18} />
        </a>
        <button
          className="plain-link"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(profile.email);
              setCopied('EMAIL COPIED');
            } catch {
              setCopied('COPY THE ADDRESS MANUALLY');
            }
          }}
        >
          <Copy size={16} /> COPY EMAIL
        </button>
      </div>
      <p role="status">{copied}</p>
      <a
        className="plain-link"
        href={profile.github}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Github size={18} /> GITHUB / GURU669 <ArrowUpRight size={18} />
      </a>
      <p className="fine-print">Resume available on request.</p>
    </section>
  );
}
export default function App() {
  const reduced = useReduced();
  const [phase, setPhase] = useState<Phase>('inside'),
    [menu, setMenu] = useState(false),
    [palette, setPalette] = useState(false);
  const prev = useRef<Phase>('inside');
  const go = useCallback((id: string) => {
    setMenu(false);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      setPhase((p) => (p === 'inside' ? 'return' : 'idle'));
      return;
    }
    setPhase('inside');
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
      history.replaceState(null, '', '#' + id);
    });
  }, []);
  useEffect(() => {
    if (location.hash && location.hash !== '#home') {
      setPhase('inside');
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      );
    } else
      setPhase(
        matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'idle'
          : 'loading',
      );
  }, []);
  useEffect(() => {
    document.body.classList.toggle('intro-locked', phase !== 'inside');
    if (
      phase === 'inside' &&
      (prev.current === 'dive' || prev.current === 'loading')
    )
      window.scrollTo(0, 0);
    prev.current = phase;
    return () => document.body.classList.remove('intro-locked');
  }, [phase]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false);
        setPalette(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  useEffect(() => {
    if (phase !== 'inside' || reduced) return;
    const since = performance.now();
    const can = () => performance.now() - since > 900 && scrollY <= 1;
    let y = 0;
    const w = (e: WheelEvent) => {
      if (can() && e.deltaY < -25) setPhase('return');
    };
    const k = (e: KeyboardEvent) => {
      if (
        can() &&
        ['ArrowUp', 'PageUp', 'Home'].includes(e.key) &&
        !(e.target as HTMLElement)?.closest(
          'input,textarea,select,button,a,dialog',
        )
      )
        setPhase('return');
    };
    const start = (e: TouchEvent) => {
      y = e.touches[0].clientY;
    };
    const end = (e: TouchEvent) => {
      if (can() && e.changedTouches[0].clientY - y > 65) setPhase('return');
    };
    window.addEventListener('wheel', w, { passive: true });
    window.addEventListener('keydown', k);
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchend', end, { passive: true });
    return () => {
      window.removeEventListener('wheel', w);
      window.removeEventListener('keydown', k);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchend', end);
    };
  }, [phase, reduced]);
  return (
    <>
      <a
        href="#about"
        className="skip-access"
        onClick={(e) => {
          e.preventDefault();
          go('about');
        }}
      >
        Skip introduction
      </a>
      <header className="chrome">
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            go('home');
          }}
        >
          <Decode text="GURU.DEV" />
          <span>
            COMPUTER SCIENCE
            <br />
            CLASS OF 2028
          </span>
        </a>
        <div className="menu-wrap" onMouseLeave={() => setMenu(false)}>
          <button
            className="menu-tab"
            aria-expanded={menu}
            aria-controls="site-menu"
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X size={15} /> : <Menu size={15} />} MENU
          </button>
          {menu && (
            <nav
              id="site-menu"
              className="menu-list"
              aria-label="Main navigation"
            >
              {links.map(([id, label], i) => (
                <a
                  key={id}
                  href={'#' + id}
                  onClick={(e) => {
                    e.preventDefault();
                    go(id);
                  }}
                >
                  <Decode text={'/ ' + label.toUpperCase()} />
                  <span>0{i}</span>
                </a>
              ))}
            </nav>
          )}
        </div>
        <button className="explore" onClick={() => go('projects')}>
          EXPLORE <ArrowRight size={16} />
        </button>
      </header>
      <div className="contact-pill">
        <span>CONNECT:</span>
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
        >
          <Github size={18} />
        </a>
        <a href={'mailto:' + profile.email} aria-label="Email">
          <Mail size={18} />
        </a>
        <button
          aria-label="Open command palette"
          onClick={() => {
            setPhase('inside');
            setPalette(true);
          }}
        >
          <TerminalIcon size={18} />
        </button>
      </div>
      <Intro phase={phase} setPhase={setPhase} reduced={reduced} go={go} />
      <main id="main" inert={phase !== 'inside' ? true : undefined}>
        <h1 className="sr-only">
          Guru Prasanth — Software Developer Portfolio
        </h1>
        <section id="about" className="statement">
          <div className="crt-texture" />
          <div className="statement-content">
            <div className="section-top">
              <span>/ 00 SYSTEM IDENTITY</span>
              <span>PORTFOLIO / 2028</span>
            </div>
            <h2>
              <Decode text="GURU PRASANTH" /> <span className="accent">→</span>{' '}
              <Decode text="BUILDS SOFTWARE, EXPLORES DATA, AND LEARNS BY MAKING." />
            </h2>
            <p>{profile.bio}</p>
            <a href="#skills" className="plain-link">
              INITIALIZE CAPABILITIES <ArrowDown size={17} />
            </a>
          </div>
        </section>
        <Capabilities reduced={reduced} />
        <Work />
        <section className="section-wrap skill-archive">
          <div className="section-top">
            <span>/ 03 TECHNOLOGY INDEX</span>
            <span>TOOLS IN PRACTICE</span>
          </div>
          <h2>
            <Decode text="TECH STACK" />
          </h2>
          {Object.entries(groups).map(([category, items]) => (
            <div className="skill-row" key={category}>
              <h3>{category}</h3>
              <div>
                {items.map((name) => (
                  <span
                    className={name === 'Python' ? 'accent' : ''}
                    key={name}
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>
        <section className="section-wrap education" id="journey">
          <div className="section-top">
            <span>/ 04 EDUCATION</span>
            <span>CURRENT PATH</span>
          </div>
          <div>
            <h2>
              <Decode text="2028" />
            </h2>
            <p>
              {profile.school}
              <br />
              {profile.department}
              <br />
              <span className="fine-print">EXPECTED GRADUATION</span>
            </p>
          </div>
        </section>
        <div className="section-wrap lab">
          <Terminal />
          <GithubSection />
        </div>
        <Contact />
      </main>
      <footer>
        <span>© {new Date().getFullYear()} GURU PRASANTH</span>
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            go('home');
          }}
        >
          REPLAY INTRO <ArrowUpRight size={14} />
        </a>
      </footer>
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </>
  );
}
