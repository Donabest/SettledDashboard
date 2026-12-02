"use client";

import { useParams } from "next/navigation";
import { AuthRecoveryShell } from "../../components/authRecoveryShell";
import ResetPasswordForm from "../../components/resetPasswordForm";

export default function ResetPasswordPage() {
  const params = useParams<{ token: string }>();
  return <AuthRecoveryShell><ResetPasswordForm token={params.token} /></AuthRecoveryShell>;
}
