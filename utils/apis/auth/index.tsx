import type { TLoginPayload, TLoginResponse } from '@/@types/api/auth.types';
import { http } from '@/utils/services/http';

type THandleUserLogin = TLoadingProps & { payload: TLoginPayload };

export const handleUserLogin = async ({ payload, setLoading }: THandleUserLogin) => {
  setLoading?.('login', true);

  try {
    return await http.post<TLoginResponse>('/auth/login', payload);
  } catch (error) {
    // The form shows the failure inline, so no toast here
    return (error as { response?: { status: number } }).response;
  } finally {
    setLoading?.('login', false);
  }
};
