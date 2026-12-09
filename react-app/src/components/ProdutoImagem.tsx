import { useState } from 'react';
import { Icon } from './Icon';

interface ProdutoImagemProps {
  src: string;
  nome: string;
  width: number;
  height: number;
}

/** Foto do prato. Se o arquivo não existir/carregar, mostra um bloco neutro em vez de ícone quebrado. */
export function ProdutoImagem({ src, nome, width, height }: ProdutoImagemProps) {
  const [falhou, setFalhou] = useState(false);
  if (falhou) {
    return (
      <div className="img-placeholder" role="img" aria-label={`Foto de ${nome} indisponível`}>
        <Icon name="restaurant" />
      </div>
    );
  }
  return <img src={src} alt={nome} loading="lazy" width={width} height={height} onError={() => setFalhou(true)} />;
}
