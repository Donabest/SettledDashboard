import { LogOut, Settings, User } from "lucide-react";
import Link from "next/link";

type props = {
  isProfile: boolean;
  closeMenu: () => void;
};

const profileMenuList = [
  {
    label: "Profile",
    icon: User,
    link: "/Settings",
  },
  {
    label: "Settings",
    icon: Settings,
    link: "/Settings",
  },
];
function profileMenu({ isProfile, closeMenu }: props) {
  return (
    <>
      {isProfile && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-56 rounded-sm border border-border bg-card p-1.5 shadow-xl shadow-black/40"
        >
          <div className="border-b border-border px-3 py-2.5">
            <p className="text-sm font-medium text-white">John Doe</p>
            <p className="mt-0.5 truncate text-xs text-muted">
              john.doe@gmail.com
            </p>
          </div>
          <div className="py-1">
            {profileMenuList.map((list, i) => (
              <Link
                key={i}
                href={list.link}
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-xs text-muted transition-colors hover:bg-white/5 hover:text-white"
              >
                <list.icon size={15} />
                {list.label}
              </Link>
            ))}
          </div>
          <div className="border-t border-border pt-1">
            <button
              role="menuitem"
              className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-xs text-red-400 transition-colors cursor-pointer hover:bg-red-500/10"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default profileMenu;
