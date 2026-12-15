import type { InputHTMLAttributes, ReactNode } from 'react';

export type TTextField = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  trailing?: ReactNode;
};
