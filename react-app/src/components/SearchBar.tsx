import { Icon } from './Icon';

interface SearchBarProps {
  valor: string;
  onChange: (valor: string) => void;
}

export function SearchBar({ valor, onChange }: SearchBarProps) {
  return (
    <label className="search">
      <span className="sr-only">Buscar no cardápio</span>
      <Icon name="search" className="search__icon" />
      <input
        type="search"
        className="input search__input"
        placeholder="Buscar prato, lanche ou bebida"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
    </label>
  );
}
