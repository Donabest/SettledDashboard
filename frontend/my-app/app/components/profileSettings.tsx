"use client";

import { Camera, Save, UserRound } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useActionFeedback } from "../context/actionFeedback";
import { useUser } from "../services/useUser";
import { getAuthSession, getAuthUser } from "../services/authSessions";
import { updateProfile } from "../services/userApi";
import { uploadProfilePhoto } from "../services/settingsApi";
import { useSettingImage } from "../Settings/useSettingImage";
import { avatarColor } from "../utils/avatarColorPalette";
import { initials } from "../utils/format";
import type { User } from "../types/apiResponseType";
import type { prop } from "../utils/type";
import SettingsHeader from "./settingsHeader";

type ProfileDraft = { name: string; email: string; phone: string };

function ProfileSettings({ activeTab }: prop) {
  const { getUser, isLoading } = useUser(getAuthSession());
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoVersion, setPhotoVersion] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const user = getUser;
  const {
    imageUrl: savedPhoto,
    error: photoError,
    isLoading: isPhotoLoading,
  } = useSettingImage("profile", Boolean(user?.photo), photoVersion);
  const displayName = user?.name ?? getAuthUser()?.name ?? "Account";
  const profile = draft ?? {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  };

  if (activeTab !== "Profile") return null;

  function updateField(field: keyof ProfileDraft, value: string) {
    setDraft((current) => ({ ...profile, ...current, [field]: value }));
  }

  async function saveProfile(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    try {
      const updatedUser = await updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim() || null,
      });
      queryClient.setQueryData<User>(["user"], updatedUser);
      setDraft(null);
      notify({
        title: "Profile saved",
        description: "Your account details have been updated.",
      });
    } catch (error) {
      notify({
        tone: "error",
        title: "Couldn't save profile",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function changePhoto(file?: File) {
    if (!file) return;
    if (
      !/image\/(jpeg|png|webp)/.test(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      notify({
        tone: "error",
        title: "Photo not accepted",
        description: "Choose a JPG, PNG, or WEBP image under 2 MB.",
      });
      return;
    }
    const localPreview = URL.createObjectURL(file);
    setPhotoPreview(localPreview);
    setIsUploading(true);
    try {
      const updatedUser = await uploadProfilePhoto(file);
      queryClient.setQueryData<User>(["user"], updatedUser);
      URL.revokeObjectURL(localPreview);
      setPhotoPreview(null);
      setPhotoVersion((version) => version + 1);
      notify({
        title: "Photo updated",
        description: "Your profile photo has been saved.",
      });
    } catch (error) {
      URL.revokeObjectURL(localPreview);
      setPhotoPreview(null);
      notify({
        tone: "error",
        title: "Couldn't upload photo",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsUploading(false);
    }
  }

  const photo = photoPreview ?? savedPhoto;
  const userId = user?.id ?? "profile";

  return (
    <div>
      <SettingsHeader
        title="Profile"
        desc="Your personal details used across the workspace."
      />
      <div className="mt-6 flex items-center gap-4">
        {photo ? (
          <div
            aria-label={`${profile.name || displayName} profile photo`}
            role="img"
            className="h-16 w-16 shrink-0 rounded-full bg-cover bg-center"
            style={{ backgroundImage: `url("${photo}")` }}
          />
        ) : user?.photo && isPhotoLoading && !photoPreview ? (
          <div
            role="status"
            aria-label="Loading profile photo"
            className="h-16 w-16 shrink-0 animate-pulse rounded-full border border-border bg-white/10"
          />
        ) : (
          <div
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-1 ${avatarColor(userId)}`}
          >
            {profile.name ? initials(profile.name) : <UserRound size={21} />}
          </div>
        )}
        <div>
          <label className="inline-flex cursor-pointer items-center gap-2 border border-border px-3 py-2 text-xs text-white transition-colors hover:bg-white/5">
            <Camera size={14} />
            {isUploading ? "Uploading…" : "Change photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={isUploading}
              onChange={(event) =>
                void changePhoto(event.currentTarget.files?.[0])
              }
            />
          </label>
          <p className="mt-1.5 text-[11px] text-muted">
            JPG, PNG, or WEBP. Max 2 MB.
          </p>
          {photoError && user?.photo && (
            <div className="mt-1">
              <p role="alert" className="max-w-sm text-[11px] text-amber-300">
                {photoError}
              </p>
              <button
                type="button"
                onClick={() => setPhotoVersion((version) => version + 1)}
                className="mt-1 text-[11px] text-white hover:underline"
              >
                Retry image
              </button>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={saveProfile} className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Full name</span>
            <input
              required
              autoComplete="name"
              value={profile.name}
              onChange={(event) => updateField("name", event.target.value)}
              className="input rounded-none"
            />
          </label>
          <label className="block">
            <span className="label">Email address</span>
            <input
              required
              type="email"
              autoComplete="email"
              value={profile.email}
              onChange={(event) => updateField("email", event.target.value)}
              className="input rounded-none"
            />
          </label>
          <label className="block">
            <span className="label">Phone number</span>
            <input
              type="tel"
              autoComplete="tel"
              value={profile.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="Add phone number"
              className="input rounded-none"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={
            isLoading ||
            isSaving ||
            !profile.name.trim() ||
            !profile.email.trim()
          }
          className="mt-7 inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={15} />
          {isSaving ? "Saving…" : "Save profile"}
        </button>
      </form>
    </div>
  );
}

export default ProfileSettings;
