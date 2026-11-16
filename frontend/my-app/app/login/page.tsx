import FloatingCard from "./floatingCard";
import LoginForm from "./loginForm";
import LoginInvoicePreview from "./loginInvoicePreview";

function page() {
  return (
    <section className="max-w-6xl mx-auto text-white">
      <div className="grid grid-cols-2 gap-4 justify-between items-center divide-x divide-border">
        <LoginForm />

        <div className="relative font-bricolage">
          <LoginInvoicePreview />
          <FloatingCard />
        </div>
      </div>
    </section>
  );
}

export default page;
