"use client";

import { Eye, EyeOff, Save } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useActionFeedback } from "../context/actionFeedback";
import { updatePassword } from "../services/userApi";
import { saveAuthSession } from "../services/authSessions";
import type { prop } from "../utils/type";
import SettingsHeader from "../components/settingsHeader";

function SecuritySetting({ activeTab }: prop) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  if (activeTab !== "Security") return null;

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirmPassword) {
      notify({ tone: "error", title: "Passwords do not match", description: "Check the new password and confirmation." });
      return;
    }
    setIsSaving(true);
    try {
      const response = await updatePassword({ currentPassword, password, confirmPassword });
      saveAuthSession(response.token, { id: response.user.id, name: response.user.name });
      queryClient.setQueryData(["user"], response.user);
      setCurrentPassword("");
      setPassword("");
      setConfirmPassword("");
      notify({ title: "Password updated", description: "Your account password has been changed." });
    } catch (error) {
      notify({ tone: "error", title: "Couldn't update password", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setIsSaving(false);
    }
  }

  const fields = [
    { id: "currentPassword", label: "Current password", value: currentPassword, setValue: setCurrentPassword, autocomplete: "current-password" },
    { id: "newPassword", label: "New password", value: password, setValue: setPassword, autocomplete: "new-password" },
    { id: "confirmPassword", label: "Confirm new password", value: confirmPassword, setValue: setConfirmPassword, autocomplete: "new-password" },
  ];

  return (
    <div>
      <SettingsHeader title="Security" desc="Change the password you use to sign in." />
      <form onSubmit={submit} className="mt-6 max-w-xl">
        <div className="space-y-4">
          {fields.map((field) => (
            <label key={field.id} className="block"><span className="label">{field.label}</span><span className="relative block"><input required minLength={field.id === "currentPassword" ? undefined : 8} autoComplete={field.autocomplete} type={showPasswords ? "text" : "password"} value={field.value} onChange={(event) => field.setValue(event.target.value)} className="input rounded-none pr-11" /><button type="button" onClick={() => setShowPasswords((visible) => !visible)} aria-label={showPasswords ? "Hide passwords" : "Show passwords"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white">{showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>
          ))}
        </div>
        <button type="submit" disabled={isSaving || !currentPassword || password.length < 8 || !confirmPassword} className="mt-6 inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-50"><Save size={15} />{isSaving ? "Updating…" : "Update password"}</button>
      </form>
    </div>
  );
}

export default SecuritySetting;
