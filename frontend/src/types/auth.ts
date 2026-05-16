export type User = {
  id: number;
  full_name: string;
  email: string;
  age: number | null;
  gender: string | null;
  created_at: string | null;
};

export type AuthResponse = {
  message: string;
  user: User;
  access_token: string;
  refresh_token: string;
  token_type: "Bearer";
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
};
