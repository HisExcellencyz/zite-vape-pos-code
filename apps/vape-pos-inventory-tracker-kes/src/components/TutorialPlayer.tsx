import { useEffect, useRef, useState } from 'react';
import { Check, Monitor, Pause, Play, RotateCcw, SkipBack, SkipForward, Smartphone, VolumeX } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import { TUTORIAL_MEDIA } from '../lib/tutorialData';

/** One spoken sentence: when it starts (seconds), its picture, and the part of the picture to light up (left, top, width, height in %). */
export type Beat = { at: number; say: string; img: string; spot?: [number, number, number, number] };
export type Lesson = { audio: string; seconds: number; beats: Beat[] };
/** `area` = shown only to people whose role can open that page. */
export type Step = { id: string; title: string; area?: string; web: Lesson; phone: Lesson };
type Version = 'web' | 'phone';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const SPEEDS = [1, 1.25, 0.8];

/** The spoken lessons: real screens, the part being explained lit up, and the words underneath. */
export default function TutorialPlayer({ steps }: { steps: Step[] }) {
  const [version, setVersion] = useState<Version>(() => (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px), (min-width: 500px) and (hover: hover) and (pointer: fine)').matches ? 'web' : 'phone'));
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [noSound, setNoSound] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const audio = useRef<HTMLAudioElement>(null);
  const top = useRef<HTMLElement>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const step = steps[Math.min(index, steps.length - 1)];
  const lesson = step[version];
  const src = TUTORIAL_MEDIA + lesson.audio;
  const beatNo = Math.max(0, lesson.beats.filter((b) => time >= b.at - 0.05).length - 1);
  const beat = lesson.beats[beatNo];
  const last = index >= steps.length - 1;
  const finished = last && !playing && time >= lesson.seconds - 0.3;

  const go = (i: number, play = playing) => { setIndex(i); setTime(0); setPlaying(play); };
  const change = (v: Version) => { setVersion(v); setTime(0); };
  const end = () => {
    setSeen((s) => (s.includes(step.id) ? s : [...s, step.id]));
    if (last) { setPlaying(false); setTime(lesson.seconds); } else go(index + 1, true);
  };
  const endRef = useRef(end); endRef.current = end;

  // The sound follows the lesson, the play button and the speed.
  useEffect(() => { const a = audio.current; if (a && !noSound) { a.src = src; a.load(); } }, [src, noSound]);
  useEffect(() => {
    const a = audio.current; if (!a || noSound) return;
    a.playbackRate = speed;
    if (playing) a.play().catch((e: Error) => { if (e.name === 'NotAllowedError') setPlaying(false); }); else a.pause();
  }, [playing, speed, src, noSound]);

  // The size of the picture window, so a phone picture can be as wide as it allows and slide to the lit part.
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Smooth captions; if the sound can't load, a plain clock keeps the lesson moving.
  useEffect(() => {
    if (!playing) return;
    let before = performance.now();
    const t = setInterval(() => {
      const now = performance.now(), dt = ((now - before) / 1000) * speed; before = now;
      const a = audio.current;
      if (!noSound) { if (a && !a.seeking && a.readyState > 0 && !a.ended) setTime(a.currentTime); }
      else setTime((x) => x + dt);
    }, 150);
    return () => clearInterval(t);
  }, [playing, speed, noSound, src]);
  useEffect(() => { if (noSound && playing && time >= lesson.seconds) endRef.current(); }, [noSound, playing, time, lesson.seconds]);

  // Load pictures early, so there is no gap, but only once the voice has arrived: on a slow connection the voice comes first.
  useEffect(() => {
    const a = audio.current;
    const early = () => [...lesson.beats, ...(steps[index + 1]?.[version].beats ?? [])].forEach((b) => { new Image().src = TUTORIAL_MEDIA + b.img; });
    if (!a || noSound || a.readyState === 4) { early(); return; }
    a.addEventListener('canplaythrough', early, { once: true });
    return () => a.removeEventListener('canplaythrough', early);
  }, [lesson, steps, index, version, noSound]);

  const seek = (s: number) => { setTime(s); if (audio.current && !noSound) audio.current.currentTime = s; };
  const show = () => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const toggle = () => { if (finished) { go(0, true); return; } if (!playing) show(); setPlaying(!playing); };
  const pick = (i: number) => { go(i, true); show(); };

  const [x, y, w, h] = beat.spot ?? [0, 0, 100, 100];
  const zoom = beat.spot ? Math.max(1, Math.min(1.6, 75 / Math.max(w, h))) : 1;
  const edge = (p: number, size: number) => (size >= 100 ? 50 : Math.min(100, Math.max(0, (p / (100 - size)) * 100)));
  const phone = version === 'phone';
  // Phone pictures are twice as tall as wide.
  const pw = beat.spot ? Math.max(box.h / 2, Math.min(box.w, (box.h * 0.92) / (h / 50))) : Math.min(box.w, box.h / 2), ph = pw * 2;
  const place = phone
    ? { width: pw, height: ph, left: (box.w - pw) / 2, top: Math.min(0, Math.max(box.h - ph, box.h / 2 - ((y + h / 2) / 100) * ph)) }
    : { inset: 0, transform: `scale(${zoom})`, transformOrigin: `${edge(x, w)}% ${edge(y, h)}%` };
  const Mode = ({ v, icon: Icon, children }: { v: Version; icon: typeof Monitor; children: string }) => (
    <button onClick={() => change(v)} aria-pressed={version === v}
      className={cn('flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition sm:flex-none', version === v ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground')}>
      <Icon className="h-5 w-5" />{children}
    </button>
  );

  return (
    <div className="space-y-4">
      <audio ref={audio} preload="auto" onEnded={end} onError={() => { if (audio.current?.error && audio.current.getAttribute('src')) setNoSound(true); }} />
      <div className="flex gap-1 rounded-2xl border bg-card p-1 sm:w-fit" role="group" aria-label="Which version to learn">
        <Mode v="phone" icon={Smartphone}>On a phone</Mode><Mode v="web" icon={Monitor}>On a computer</Mode>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <section ref={top} className={cn('h-fit min-w-0 scroll-mt-[calc(var(--head,0px)+0.75rem)] overflow-hidden rounded-2xl border bg-card shadow-md', phone && 'sm:flex')} aria-label="Lesson">
          <div className={cn('flex justify-center bg-neutral-900 p-3 sm:p-4', phone && 'sm:shrink-0')}>
            <button ref={stage} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} data-tour="screen"
              className={cn('relative block overflow-hidden bg-neutral-800', phone ? 'h-[max(15rem,calc(100dvh-30rem))] w-full rounded-lg ring-1 ring-neutral-700 sm:aspect-[1/2] sm:h-[min(78vh,40rem)] sm:w-auto sm:rounded-[1.5rem] sm:ring-4' : 'aspect-[1280/760] w-full rounded-lg ring-1 ring-neutral-700 lg:max-w-[max(26rem,calc((100dvh-22rem)*1.684))]')}>
              <div className="absolute transition-all duration-700 ease-out" style={place}>
                <img src={TUTORIAL_MEDIA + beat.img} alt={beat.say} className="h-full w-full object-cover object-top" />
                {beat.spot && <span className="pointer-events-none absolute rounded-lg ring-[3px] ring-amber-400 transition-all duration-500" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, boxShadow: '0 0 0 3px #fbbf24, 0 0 0 2000px rgb(0 0 0 / 0.45)' }} />}
              </div>
              {!playing && <span className="absolute inset-0 flex items-center justify-center bg-black/30"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-neutral-900 shadow-xl">{finished ? <RotateCcw className="h-7 w-7" /> : <Play className="ml-1 h-8 w-8 fill-current" />}</span></span>}
            </button>
          </div>
          <div className={cn('min-w-0 space-y-3 p-4', phone && 'sm:flex sm:flex-1 sm:flex-col sm:justify-center')}>
            <p className="text-xs font-bold uppercase tracking-wide text-primary">Lesson {index + 1} of {steps.length}: {step.title}</p>
            <p className="min-h-[5.25rem] text-base font-medium leading-snug text-foreground sm:min-h-[3.5rem] sm:text-lg">{beat.say}</p>
            <input type="range" aria-label="Position in the lesson" min={0} max={lesson.seconds} step={0.1} value={Math.min(time, lesson.seconds)} onChange={(e) => seek(Number(e.target.value))} className="h-2 w-full cursor-pointer" style={{ accentColor: 'hsl(var(--primary))' }} />
            <div className="flex items-center gap-2">
              <Button size="icon" variant="outline" className="h-11 w-11" aria-label="Previous lesson" title="Previous lesson" disabled={index === 0} onClick={() => go(index - 1)}><SkipBack className="h-5 w-5" /></Button>
              <Button className="h-11 min-w-[6.5rem] gap-2" onClick={toggle}>{finished ? <><RotateCcw className="h-5 w-5" />Restart</> : playing ? <><Pause className="h-5 w-5" />Pause</> : <><Play className="h-5 w-5" />Play</>}</Button>
              <Button size="icon" variant="outline" className="h-11 w-11" aria-label="Next lesson" title="Next lesson" disabled={last} onClick={() => go(index + 1)}><SkipForward className="h-5 w-5" /></Button>
              <span className="flex-1 text-right text-xs tabular-nums text-muted-foreground">{clock(Math.min(time, lesson.seconds))} / {clock(lesson.seconds)}</span>
              <Button variant="ghost" className="h-11 px-2 text-sm" title="Voice speed" aria-label={`Voice speed ${speed}`} onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}>{speed}x</Button>
            </div>
            {noSound && <p className="flex items-center gap-2 text-xs text-muted-foreground"><VolumeX className="h-4 w-4 shrink-0" />The voice could not load. Check the internet connection; the lesson still plays with its words.<button className="shrink-0 font-semibold text-primary underline" onClick={() => setNoSound(false)}>Try again</button></p>}
          </div>
        </section>

        <ol className="h-fit divide-y overflow-hidden rounded-2xl border bg-card shadow-sm" aria-label="Lessons">
          {steps.map((s, i) => (
            <li key={s.id}>
              <button onClick={() => pick(i)} aria-current={i === index} className={cn('flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition hover:bg-muted', i === index && 'bg-muted font-bold')}>
                <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold', i === index && 'border-primary bg-primary text-primary-foreground')}>{seen.includes(s.id) && i !== index ? <Check className="h-3.5 w-3.5 text-primary" /> : i + 1}</span>
                <span className="min-w-0 flex-1">{s.title}</span><span className="text-xs font-normal tabular-nums text-muted-foreground">{clock(s[version].seconds)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
