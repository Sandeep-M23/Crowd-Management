import { redirect } from 'next/navigation';
import { PATH } from '@/utils/constants/others/paths';

// Middleware also handles this, so the redirect only covers direct renders
export default function Home() {
  redirect(PATH.OVERVIEW);
}
