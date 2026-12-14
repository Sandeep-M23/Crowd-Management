import type { TLoginPayload, TLoginResponse } from '@/@types/api/auth.types';
import { USE_MOCK } from '@/utils/constants/others/config';
import { http } from '@/utils/services/http';
import { mockResponse } from '@/utils/services/mock';

type THandleUserLogin = TLoadingProps & { payload: TLoginPayload };

export const handleUserLogin = async ({ payload, setLoading }: THandleUserLogin) => {
  setLoading?.('login', true);

  try {
    if (USE_MOCK) return await mockResponse<TLoginResponse>({ token: 'mock-token' });
    return await http.post<TLoginResponse>('/auth/login', payload);
  } catch (error) {
    // The form shows the failure inline, so no toast here
    return (error as { response?: { status: number } }).response;
  } finally {
    setLoading?.('login', false);
  }
};
