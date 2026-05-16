import { PublicLayout } from "@/presentation/layouts/public-layout";
import { HomePage } from "@/presentation/pages/home-page";

export default function Home() {
  return (
    <PublicLayout variant="marketing">
      <HomePage />
    </PublicLayout>
  );
}
