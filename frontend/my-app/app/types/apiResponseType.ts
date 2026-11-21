export type AuthResponse = {
  token: string;
  status: "Success";
  message?: string;
  user: AuthUser;
};

type AuthUser = {
  id: string;
  name: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  message?: string;
};
