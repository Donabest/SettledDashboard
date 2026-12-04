import Image from "next/image";
import { UserRound } from "lucide-react";
import type { User } from "../types/apiResponseType";
import { avatarColor } from "../utils/avatarColorPalette";
import { initials } from "../utils/format";

export default function ProfileAvatar({
  user,
  imageUrl,
  isImageLoading = false,
  className,
}: {
  user?: User;
  imageUrl?: string | null;
  isImageLoading?: boolean;
  className: string;
}) {
  if (imageUrl) {
    return (
      <Image
        src={imageUrl}
        alt={`${user?.name || "Profile"} profile photo`}
        width={40}
        height={40}
        unoptimized
        className={`${className} rounded-full object-cover`}
      />
    );
  }

  if (isImageLoading) {
    return (
      <span
        aria-label="Profile photo is loading"
        role="status"
        className={`${className} block shrink-0 animate-pulse rounded-full border border-border bg-white/10`}
      />
    );
  }

  return (
    <span
      aria-label={`${user?.name || "Account"} profile`}
      className={`${className} flex shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-1 ${user?.id ? avatarColor(user.id) : "bg-primary text-secondary"}`}
    >
      {user?.name ? initials(user.name) : <UserRound size={16} />}
    </span>
  );
}
