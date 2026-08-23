"use client";
import Navbar from "./components/navbar";
import Sidebar from "./components/sidebar";

function page() {
  return (
    <main className="text-white flex flex-col h-screen overflow-hidden">
      <Navbar />
      <section className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 overflow-auto">main</div>
      </section>
    </main>
  );
}

export default page;
