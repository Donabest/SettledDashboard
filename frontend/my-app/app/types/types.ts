export type LineItem = {
  id: number;
  description: string;
  quantity: number;
  rate: number;
};

export type AuthValues = {
  name?: string;
  email: string;
  password: string;
  confirmPassword?: string;
};

export type loginValues = {
  email: string;
  password: string;
};

export type signupValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};
