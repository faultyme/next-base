import { AuthForm } from "@/components/auth/auth-form";

export default function Home() {
  const providers = {
    google: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
    ),
    github: Boolean(
      process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET,
    ),
  };

  return <AuthForm providers={providers} />;
}
