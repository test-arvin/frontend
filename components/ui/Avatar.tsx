const COLORS = [
  'bg-indigo-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-sky-500',
  'bg-violet-500',
];

function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

function colorFor(name: string): string {
  const hash = [...name].reduce(
    (total, char) => total + char.charCodeAt(0),
    0,
  );
  return COLORS[hash % COLORS.length];
}

type AvatarProps = {
  name: string;
  size?: 'sm' | 'md';
};

export function Avatar({ name, size = 'sm' }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${colorFor(
        name,
      )} ${size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-9 w-9 text-xs'}`}
    >
      {initials(name)}
    </span>
  );
}
