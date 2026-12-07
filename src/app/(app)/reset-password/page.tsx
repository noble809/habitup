import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/auth/AuthForms";
import { Card } from "@/components/ui/Card";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.auth.resetMeta };

export default function ResetPasswordPage() {
  return (
    <Card className="mx-auto max-w-[440px]">
      <h1 className="mb-4 font-display text-h1">{t.auth.resetTitle}</h1>
      <NewPasswordForm />
    </Card>
  );
}
