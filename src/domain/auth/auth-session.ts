export type UserRole = "candidate" | "admin";
export type UserPlan = "freemium";

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  role: UserRole;
  plan?: UserPlan;
};

export type AuthSession = AuthTokens & {
  user: AuthUser;
};
