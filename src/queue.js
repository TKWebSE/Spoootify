// The current item stays first when shuffle is enabled.
export function shuffled(ids, current) {
  const rest = ids.filter(id => id !== current);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [current, ...rest];
}

export function target(ids, current, step, repeat, ended = false) {
  const index = ids.indexOf(current);
  if (index < 0) return null;
  if (ended && repeat === 'one') return current;
  if (ended && index === ids.length - 1 && repeat !== 'all') return null;
  return ids[(index + step + ids.length) % ids.length];
}

export function clock(n) {
  const seconds = Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
