import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center p-4 bg-[#FAFAFA] dark:bg-[#141414] text-foreground">
      <LoginForm />
    </main>
  );
}
