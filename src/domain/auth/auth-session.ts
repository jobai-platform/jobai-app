export type UserRole = "candidate" | "admin";
export type UserPlan = "freemium";

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
};

export type AuthAvatarAsset = {
  data: Uint8Array;
  contentType: string;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  username?: string;
  linkedin_id?: string | null;
  linkedin_url?: string | null;
  created_at?: string | null;
  first_name?: string;
  last_name?: string;
  avatar_url?: string | null;
  role: UserRole;
  plan?: UserPlan;
};

export type AuthSession = AuthTokens & {
  user: AuthUser;
};
