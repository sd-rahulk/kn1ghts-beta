import { AuthScreen } from "@/components/community/AuthForms";

export const metadata = { title: "Create account", robots: { index: false, follow: false } };

export default function SignUpPage() {
  return <AuthScreen mode="sign-up" />;
}
