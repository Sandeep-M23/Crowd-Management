import type { TLoginPayload, TLoginResponse } from '@/@types/api/auth.types';
import { postData } from '@/utils/services/axios';

// Resolves to the token; a wrong password rejects with a 401 error
export const handleUserLogin = async (payload: TLoginPayload) => {
  const data = await postData<TLoginResponse | string>('/auth/login', payload);
  const token = typeof data === 'string' ? data : (data.token ?? data.accessToken);

  if (!token) throw new Error('The login response did not include a token');
  return token;
};
