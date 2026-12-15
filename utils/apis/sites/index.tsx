import type { TSite } from '@/@types/api/sites.types';
import { handleError } from '@/utils/services/handleError';
import { http } from '@/utils/services/http';

export const handleSites = async ({ setLoading }: TLoadingProps = {}) => {
  setLoading?.('sites', true);

  try {
    return await http.get<TSite[]>('/sites');
  } catch (error) {
    handleError(error, 'Could not load sites');
  } finally {
    setLoading?.('sites', false);
  }
};
