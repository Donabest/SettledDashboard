import DashboardHome from "./components/dashboardHome";

export const dynamic = "force-dynamic";

export default function Page() {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-NG", {
    dateStyle: "full",
    timeZone: "Africa/Lagos",
  }).format(now);
  const hour = Number(new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: "Africa/Lagos",
  }).format(now));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return <DashboardHome date={date} greeting={greeting} />;
}
