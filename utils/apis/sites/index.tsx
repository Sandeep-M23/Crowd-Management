import type { TSite } from '@/@types/api/sites.types';
import { USE_MOCK } from '@/utils/constants/others/config';
import { handleError } from '@/utils/services/handleError';
import { http } from '@/utils/services/http';
import { MOCK_SITES, mockResponse } from '@/utils/services/mock';

export const handleSites = async ({ setLoading }: TLoadingProps = {}) => {
  setLoading?.('sites', true);

  try {
    if (USE_MOCK) return await mockResponse(MOCK_SITES);
    return await http.get<TSite[]>('/sites');
  } catch (error) {
    handleError(error, 'Could not load sites');
  } finally {
    setLoading?.('sites', false);
  }
};
