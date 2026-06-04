export type UserRole = "candidate" | "admin";

export type AuthSession = {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
};
