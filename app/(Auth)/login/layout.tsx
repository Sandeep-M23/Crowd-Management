import type { Metadata } from 'next';
import { HEADER_TITLE } from '@/utils/constants/others/header';

export const metadata: Metadata = { title: HEADER_TITLE.LOGIN };

export default function LoginLayout({ children }: TChildren) {
  return children;
}
