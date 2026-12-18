import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';

const buttonVariants = cva(
  'inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-emerald-800 text-white hover:bg-emerald-900 focus-visible:ring-emerald-800',
        secondary: 'bg-stone-100 text-stone-900 hover:bg-stone-200 focus-visible:ring-stone-500',
        outline: 'border border-stone-300 bg-white text-stone-900 hover:bg-stone-50 focus-visible:ring-stone-500',
        ghost: 'text-stone-700 hover:bg-stone-100 focus-visible:ring-stone-500',
        destructive: 'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-700',
      },
      size: {
        default: 'px-4 py-2',
        sm: 'min-h-[36px] px-3 text-xs',
        lg: 'min-h-[48px] px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  ),
);
Button.displayName = 'Button';
