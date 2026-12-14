export type TLoginPayload = {
  email: string;
  password: string;
};

export type TLoginResponse = {
  token?: string;
  accessToken?: string;
};
