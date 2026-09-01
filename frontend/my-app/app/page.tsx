import Link from "next/link";
import Button from "./components/button";
import DashboardOverviewInsights from "./components/dashboardOverviewInsights";
import RecentInvoices from "./components/recentInvoices";
import Stat from "./components/stat";

function page() {
  const date = new Date(Date.now()).toDateString();
  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto max-w-7xl mx-auto p-4 font-grotesk mt-6 ">
      <div className="flex justify-between items-center">
        <div className="flex flex-col space-y-2">
          <span className="text-muted text-sm italic">{date}</span>
          <p className="text-3xl">Good morning, Don</p>
        </div>
        <Link href="/Invoices/new">
          <Button>New Invoice</Button>
        </Link>
      </div>
      <Stat />
      <DashboardOverviewInsights />
      <RecentInvoices />
    </div>
  );
}

export default page;
