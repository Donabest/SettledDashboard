"use client";

import { usePathname } from "next/navigation";
import Navbar from "../components/navbar";
import Sidebar from "../components/sidebar";
import { Suspense } from "react";

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const pathName = usePathname();
  const AUTH_ROUTES = ["/login", "/signup"];
  const isAuthPage = AUTH_ROUTES.includes(pathName);

  if (isAuthPage)
    return <main className="h-full overflow-hidden ">{children}</main>;

  return (
    <main className="flex h-full flex-col overflow-hidden text-white">
      <Navbar />
      <section className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar />
        <Suspense
          fallback={<div aria-busy="true" className="min-w-0 flex-1 bg-main" />}
        >
          {children}
        </Suspense>
      </section>
    </main>
  );
}

export default ProtectedLayout;
