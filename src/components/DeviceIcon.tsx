import {
  Gamepad2,
  HelpCircle,
  Laptop,
  Smartphone,
  Tablet,
  Tv,
} from 'lucide-react';
import type {DeviceCategory} from '../data/routers';

interface DeviceIconProps {
  category: DeviceCategory;
  className?: string;
}

export function DeviceIcon({category, className = 'w-5 h-5'}: DeviceIconProps) {
  switch (category) {
    case 'phone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'laptop':
      return <Laptop className={className} aria-hidden="true" />;
    case 'tv':
      return <Tv className={className} aria-hidden="true" />;
    case 'console':
      return <Gamepad2 className={className} aria-hidden="true" />;
    case 'tablet':
      return <Tablet className={className} aria-hidden="true" />;
    default:
      return <HelpCircle className={className} aria-hidden="true" />;
  }
}

export function SignalBars({strength}: {strength: number}) {
  return (
    <span
      className="inline-flex items-end gap-0.5 h-3.5"
      aria-label={`قوة الإشارة ${strength} من 4`}
      title={`قوة الإشارة ${strength} من 4`}
    >
      {[1, 2, 3, 4].map((bar) => {
        const active = bar <= strength;
        const heightClass =
          bar === 1
            ? 'h-1.5'
            : bar === 2
              ? 'h-2'
              : bar === 3
                ? 'h-2.5'
                : 'h-3.5';
        return (
          <span
            key={bar}
            className={`w-1 rounded-xs transition-colors ${heightClass} ${
              active ? 'bg-teal-600' : 'bg-slate-200'
            }`}
          />
        );
      })}
    </span>
  );
}
