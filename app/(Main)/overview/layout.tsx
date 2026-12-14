import type { Metadata } from 'next';
import { HEADER_TITLE } from '@/utils/constants/others/header';

export const metadata: Metadata = { title: HEADER_TITLE.OVERVIEW };

export default function OverviewLayout({ children }: TChildren) {
  return children;
}
