// <svg class="i"><use href="#i-name"/></svg> — same markup as the legacy
// icon() helper. The sprite itself lives in IconSprite.tsx, rendered once in
// App.tsx.

export function Icon({ name, className = 'i' }: { name: string; className?: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={'#i-' + name} />
    </svg>
  );
}