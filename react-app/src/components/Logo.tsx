// Rosa dos ventos desenhada à mão (do design). O miolo usa o azul vivo (--color-logo-dot).
export function Logo() {
  const traco = { stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true" className="logo">
      <path {...traco} strokeWidth="1.7" d="M18.2 3.1C18.5 8.6 19.6 14.2 18.1 17.9C16.7 14.1 17.5 8.4 18.2 3.1Z" />
      <path {...traco} strokeWidth="1.7" d="M18.1 32.8C17.6 27.3 16.8 21.8 18.1 17.9C19.5 21.9 18.9 27.2 18.1 32.8Z" />
      <path {...traco} strokeWidth="1.7" d="M3.2 18.1C8.8 17.6 14.1 16.8 18.1 17.9C14.2 19.4 8.7 18.8 3.2 18.1Z" />
      <path {...traco} strokeWidth="1.7" d="M32.7 17.8C27.2 18.4 21.8 19.1 18.1 17.9C21.9 16.5 27.3 17.2 32.7 17.8Z" />
      <path {...traco} strokeWidth="1.3" d="M9.4 9.5L15.1 15.2M26.5 9.3L20.8 15.1M9.6 26.6L15.2 20.9M26.7 26.4L20.9 20.8" />
      <circle cx="18.1" cy="17.9" r="1.9" fill="var(--color-logo-dot)" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
