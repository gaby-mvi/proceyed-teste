import {
  ArrowLeft, ArrowRight, Ban, Banknote, Bike, Check, ChevronRight, CircleAlert, CircleCheck, CircleX, Compass, Info, Minus, Plus,
  Printer, ReceiptText,
  Search, SearchX, ShoppingBag, Trash2, Utensils, UtensilsCrossed, X, type LucideIcon,
} from 'lucide-react';

// Ícones SVG embutidos no app: não dependem de fonte externa (se a internet falhar, continuam aparecendo).
// Os componentes usam nomes simples, então trocar a biblioteca depois mexe só neste arquivo.
const ICONES: Record<string, LucideIcon> = {
  search: Search,
  search_off: SearchX,
  check: Check,
  check_circle: CircleCheck,
  shopping_bag: ShoppingBag,
  add: Plus,
  remove: Minus,
  block: Ban,
  restaurant: Utensils,
  restaurant_menu: UtensilsCrossed,
  error: CircleAlert,
  info: Info,
  close: X,
  arrow_back: ArrowLeft,
  arrow_forward: ArrowRight,
  delete: Trash2,
  explore_off: Compass,
  payments: Banknote,
  receipt: ReceiptText,
  delivery: Bike,
  cancel: CircleX,
  chevron_right: ChevronRight,
  print: Printer,
};

/** Ícone decorativo (aria-hidden): o texto do botão ou do aviso é quem descreve a ação. */
export function Icon({ name, className = '' }: { name: string; className?: string }) {
  const Componente = ICONES[name];
  if (!Componente) return null;
  return <Componente className={`icon ${className}`} aria-hidden="true" strokeWidth={2} />;
}
