const AVATAR_COLORS = [
  "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  "bg-amber-400/15 text-amber-300 ring-amber-400/30",
  "bg-rose-500/15 text-rose-300 ring-rose-500/30",
];

export function avatarColor(key: string) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}
