import { Suspense } from "react";
import { LinkedInCallbackPage } from "@/presentation/auth/linkedin-callback-page";

export default function Page() {
  return (
    <Suspense>
      <LinkedInCallbackPage />
    </Suspense>
  );
}
