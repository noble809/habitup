import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/auth/AuthForms";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = { title: "New password" };

export default function ResetPasswordPage() {
  return (
    <Card className="mx-auto max-w-[440px]">
      <h1 className="mb-4 font-display text-h1">Pick a new password</h1>
      <NewPasswordForm />
    </Card>
  );
}
