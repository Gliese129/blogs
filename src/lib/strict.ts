/**
 * Text for a diagram, checked while building. MDX props are not type-checked,
 * so a label or caption lost in translation would otherwise ship as a blank.
 */
export function strict<L extends Record<string, string>, C extends string[]>(
  { labels, captions }: { labels: L; captions: C },
  count: number,
  url: URL,
): { l: L; c: C } {
  if (captions.length !== count) throw new Error(`${url.pathname}: expected ${count} captions, got ${captions.length}`);
  const l = new Proxy(labels, {
    get(target, key) {
      const value = target[key as string];
      if (value === undefined) throw new Error(`${url.pathname}: label "${String(key)}" is missing`);
      return value;
    },
  });
  return { l, c: captions };
}
