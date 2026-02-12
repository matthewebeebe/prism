import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Sign in to Prism
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Evaluate ideas collaboratively
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
