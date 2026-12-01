import { AuthScreen } from "@/components/community/AuthForms";

export const metadata = { title: "Log in", robots: { index: false, follow: false } };

export default function SignInPage() {
  return <AuthScreen mode="sign-in" />;
}
