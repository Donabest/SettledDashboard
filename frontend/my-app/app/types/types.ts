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
