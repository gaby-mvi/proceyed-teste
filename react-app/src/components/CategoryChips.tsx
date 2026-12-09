import { Icon } from './Icon';

interface CategoryChipsProps {
  categorias: string[];
  selecionada: string | null; // null = "Todos"
  onSelecionar: (categoria: string | null) => void;
}

export function CategoryChips({ categorias, selecionada, onSelecionar }: CategoryChipsProps) {
  const opcoes: { rotulo: string; valor: string | null }[] = [
    { rotulo: 'Todos', valor: null },
    ...categorias.map((c) => ({ rotulo: c, valor: c })),
  ];

  return (
    <nav aria-label="Categorias do cardápio" className="chips">
      {opcoes.map(({ rotulo, valor }) => {
        const ativo = selecionada === valor;
        return (
          <button
            key={rotulo}
            type="button"
            className={`chip ${ativo ? 'chip--active' : ''}`}
            aria-pressed={ativo}
            onClick={() => onSelecionar(valor)}
          >
            {/* O check mostra o estado sem depender só de cor (acessibilidade) */}
            {ativo && <Icon name="check" className="chip__check" />}
            {rotulo}
          </button>
        );
      })}
    </nav>
  );
}
