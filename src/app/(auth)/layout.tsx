import { AuthHero } from "@/components/auth/AuthHero";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col md:grid md:grid-cols-2">
      <AuthHero />
      <main className="relative -mt-8 flex flex-1 justify-center rounded-t-[32px] border-t-2 border-ink bg-cream px-4 pt-8 pb-12 md:mt-0 md:items-center md:rounded-none md:border-t-0 md:border-l-2 md:px-12">
        <div className="w-full max-w-[400px]">{children}</div>
      </main>
    </div>
  );
}
