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
