import type { TSite } from '@/@types/api/sites.types';
import { getData } from '@/utils/services/axios';

export const handleSites = ({ signal }: TCallOptions = {}) =>
  getData<TSite[]>('/sites', { signal });
