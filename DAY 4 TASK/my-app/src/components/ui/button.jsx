import * as React from 'react';
import { cn } from '@/lib/utils';

const variantClasses = {
  default: 'bg-slate-900 text-white shadow-xs hover:bg-slate-800',
  outline: 'border border-slate-200 bg-white shadow-xs hover:bg-slate-100 text-slate-900',
  secondary: 'bg-slate-100 text-slate-900 shadow-xs hover:bg-slate-200',
  ghost: 'hover:bg-slate-100 text-slate-900',
};

const sizeClasses = {
  default: 'h-9 px-4 py-2',
  sm: 'h-8 rounded-md px-3 text-xs',
  lg: 'h-10 rounded-md px-6',
};

const Button = React.forwardRef(
  ({ className, variant = 'default', size = 'default', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
          variantClasses[variant] || variantClasses.default,
          sizeClasses[size] || sizeClasses.default,
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button };
