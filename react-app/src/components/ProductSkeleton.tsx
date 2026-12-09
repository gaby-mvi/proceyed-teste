/** Esqueleto de carregamento: mesma forma do card, para a página não "pular" quando os dados chegam. */
export function ProductSkeleton({ quantidade = 6 }: { quantidade?: number }) {
  return (
    <div aria-busy="true">
      <p className="sr-only" role="status">Carregando cardápio…</p>
      <ul className="grid" aria-hidden="true">
        {Array.from({ length: quantidade }, (_, i) => (
          <li key={i} className="card skeleton">
            <div className="card__media skeleton__block" />
            <div className="card__body">
              <div className="skeleton__line skeleton__line--short" />
              <div className="skeleton__line" />
              <div className="skeleton__line" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
