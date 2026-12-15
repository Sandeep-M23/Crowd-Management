import type { TSite } from '@/@types/api/sites.types';
import { getData } from '@/utils/services';

export const handleSites = ({ signal }: TCallOptions = {}) =>
  getData<TSite[]>('/sites', { signal });
