import { AuthCard } from "@/presentation/auth/auth-card";
import { PublicLayout } from "@/presentation/layouts/public-layout";

export default function LoginPage() {
  return (
    <PublicLayout>
      <main className="flex min-h-[calc(100vh-84px)] items-center px-4 py-12">
        <AuthCard mode="login" />
      </main>
    </PublicLayout>
  );
}
