import {
  Headphones,
  Home,
  Laptop,
  Package,
  Smartphone,
  Sparkles,
  Watch,
} from 'lucide-react';

export function CategoryIcon({ category, className = 'h-6 w-6' }) {
  switch (category) {
    case 'audio':
      return <Headphones className={className} />;
    case 'smartphones':
      return <Smartphone className={className} />;
    case 'laptops':
      return <Laptop className={className} />;
    case 'wearables':
      return <Watch className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'accessories':
      return <Package className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
