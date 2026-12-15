export interface Step {
  caption: string;
  /** Selectors of the two ends; the arrow points at the second. */
  link?: [string, string];
  label?: string;
  tone?: 'ok' | 'bad' | 'warn' | 'gray';
}

type Point = [number, number];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Draws the arrows of a scene and returns a function that lights one up. */
function arrows(stage: HTMLElement, pairs: [string, string][]) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'wires');
  svg.setAttribute('aria-hidden', 'true');
  const label = document.createElement('div');
  label.className = 'wlab';
  stage.append(svg, label);
  let active: Step | undefined;

  const box = (selector: string) => {
    const r = stage.querySelector(selector)!.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { cx: r.left - s.left + r.width / 2, cy: r.top - s.top + r.height / 2, w: r.width, h: r.height };
  };
  type Box = ReturnType<typeof box>;

  /** Where the line from the centre of `from` towards `to` leaves the box, plus a gap. */
  const edge = (from: Box, to: Box): Point => {
    const dx = to.cx - from.cx;
    const dy = to.cy - from.cy;
    const k = Math.min(from.w / 2 / Math.abs(dx || 1e-6), from.h / 2 / Math.abs(dy || 1e-6));
    const length = Math.hypot(dx, dy) || 1;
    return [from.cx + dx * k + (dx / length) * 7, from.cy + dy * k + (dy / length) * 7];
  };

  const head = ([x, y]: Point, [ox, oy]: Point, cls: string, size: number) => {
    const length = Math.hypot(x - ox, y - oy) || 1;
    const ux = ((x - ox) / length) * size;
    const uy = ((y - oy) / length) * size;
    const back = [x - ux * 0.4, y - uy * 0.4];
    return `<path class="${cls}" d="M${x + ux} ${y + uy}L${back[0] - uy * 0.75} ${back[1] + ux * 0.75}L${back[0] + uy * 0.75} ${back[1] - ux * 0.75}Z"/>`;
  };

  const draw = () => {
    const width = stage.clientWidth;
    svg.setAttribute('viewBox', `0 0 ${width} ${stage.clientHeight}`);
    let out = '';
    for (const pair of pairs) {
      const on = active?.link && pair.every((p) => active!.link!.includes(p));
      const [from, to] = on ? active!.link! : pair;
      const start = edge(box(from), box(to));
      const end = edge(box(to), box(from));
      const tone = on ? ` on k-${active!.tone ?? ''}` : '';
      out += `<path class="wl${tone}" d="M${start}L${end}"/>`;
      out += head(start, end, `wh${on ? ' src' : ''}`, 6.5);
      out += head(end, start, `wh${on ? ` dst k-${active!.tone ?? ''}` : ''}`, on ? 9 : 6.5);
      if (on) {
        const half = label.offsetWidth / 2 + 4;
        label.style.left = `${Math.max(half, Math.min(width - half, (start[0] + end[0]) / 2))}px`;
        label.style.top = `${(start[1] + end[1]) / 2}px`;
      }
    }
    svg.innerHTML = out;
  };

  new ResizeObserver(draw).observe(stage);
  return (step: Step) => {
    active = step;
    label.className = step.link ? `wlab show k-${step.tone ?? ''}` : 'wlab';
    if (step.link) label.innerHTML = step.label ?? '';
    draw();
  };
}

export function startSteppers() {
  for (const figure of document.querySelectorAll<HTMLElement>('[data-stepper]')) {
    const { steps, pairs } = JSON.parse(figure.dataset.stepper!) as { steps: Step[]; pairs?: [string, string][] };
    const stage = figure.querySelector<HTMLElement>('.mstage')!;
    const caption = figure.querySelector('.mcap')!;
    const dots = [...figure.querySelectorAll('.mdots i')];
    const scene = stage.className;
    const light = pairs && arrows(stage, pairs);

    const show = (i: number) => {
      const passed = Array.from({ length: i }, (_, n) => `p${n + 1}`).join(' ');
      // Going back to the start should jump, not play in reverse.
      stage.className = `${scene} ${passed} ${i === 0 ? 'noanim' : ''}`;
      caption.textContent = steps[i].caption;
      dots.forEach((dot, n) => dot.classList.toggle('on', n === i));
      light?.(steps[i]);
      void stage.offsetWidth;
      stage.classList.remove('noanim');
    };

    let visible = false;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 }).observe(figure);
    show(0);
    (async () => {
      for (let i = 0; ; i = (i + 1) % steps.length) {
        if (i > 0 || caption.textContent !== steps[0].caption) show(i);
        await sleep(i === steps.length - 1 ? 3200 : 2300);
        while (!visible) await sleep(300);
      }
    })();
  }
}
