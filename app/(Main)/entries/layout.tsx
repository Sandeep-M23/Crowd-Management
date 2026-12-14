import type { Metadata } from 'next';
import { HEADER_TITLE } from '@/utils/constants/others/header';

export const metadata: Metadata = { title: HEADER_TITLE.ENTRIES };

export default function EntriesLayout({ children }: TChildren) {
  return children;
}
