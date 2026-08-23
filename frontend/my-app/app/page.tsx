import { Bell, Search, User } from "lucide-react";
import Link from "next/link";

function page() {
  return (
    <main className="text-white flex flex-col h-screen overflow-hidden">
      <nav className="flex justify-between items-center font-unbounded bg-secondary px-16 py-4 shrink-0 border-b border-border">
        <div className="flex justify-center items-center gap-50">
          <div className="text-2xl">
            <Link href="/">
              Sett<span className="text-primary">✓</span>ed
            </Link>
          </div>
          <div className="relative">
            <input
              type="text"
              className="border border-border pl-8 px-4 py-1.5 w-85 rounded-sm outline-0"
            />
            <Search
              size={18}
              className="absolute top-2.5 left-3 text-gray-400"
            />
            <p className="absolute top-2.5 right-3 text-xs bg-gray-500/20 px-1.5 py-0.5 text-gray-400 rounded-sm backdrop-blur-2xl">
              Ctrl K
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Bell size={16} className="cursor-pointer" />
          <User size={16} className="cursor-pointer" />
        </div>
      </nav>

      <section className="flex flex-1 overflow-hidden">
        <aside className="bg-secondary w-60 shrink-0 overflow-y-auto">
          sidebar
        </aside>
        <div className="flex-1 overflow-auto">main</div>
      </section>
    </main>
  );
}

export default page;
