import Image from "next/image";
import { UserRound } from "lucide-react";
import type { User } from "../types/apiResponseType";
import { avatarColor } from "../utils/avatarColorPalette";
import { initials } from "../utils/format";

export default function ProfileAvatar({
  user,
  imageUrl,
  className,
}: {
  user?: User;
  imageUrl?: string | null;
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

  return (
    <span
      aria-label={`${user?.name || "Account"} profile`}
      className={`${className} flex shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-1 ${user?.id ? avatarColor(user.id) : "bg-primary text-secondary"}`}
    >
      {user?.name ? initials(user.name) : <UserRound size={16} />}
    </span>
  );
}
