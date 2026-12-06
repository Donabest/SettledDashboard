import { getActivities } from "./activityApi";
import { getAllClient } from "./clientApi";
import { getAllInvoice } from "./invoiceApi";
import { getPayments } from "./paymentApi";
import { getNotifications } from "./notificationApi";
import { formatMoney } from "../utils/format";

export type GlobalSearchItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
};

export type GlobalSearchGroup = {
  label: string;
  items: GlobalSearchItem[];
};

const appPages = [
  { title: "Dashboard", subtitle: "Workspace overview", href: "/" },
  {
    title: "Invoices",
    subtitle: "Create and manage invoices",
    href: "/Invoices",
  },
  {
    title: "New invoice",
    subtitle: "Create an invoice",
    href: "/Invoices/new",
  },
  { title: "Clients", subtitle: "Manage your clients", href: "/Clients" },
  { title: "New client", subtitle: "Add a client", href: "/Clients" },
  {
    title: "Payments",
    subtitle: "Payment records and transactions",
    href: "/Payments",
  },
  {
    title: "Record payment",
    subtitle: "Add a payment to an invoice",
    href: "/Payments",
  },
  { title: "Activity", subtitle: "Workspace history", href: "/Activity" },
  { title: "Reports", subtitle: "Business analytics", href: "/Reports" },
  {
    title: "Notifications",
    subtitle: "Notification center",
    href: "/Notifications",
  },
  {
    title: "Settings",
    subtitle: "Account and workspace settings",
    href: "/Settings",
  },
];

function pageMatches(query: string): GlobalSearchItem[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return appPages
    .filter(({ title, subtitle }) =>
      `${title} ${subtitle}`.toLocaleLowerCase().includes(normalizedQuery),
    )
    .map((page) => ({ ...page, id: page.href }));
}

export async function searchApp(query: string): Promise<GlobalSearchGroup[]> {
  const search = query.trim();
  if (search.length < 2) return [];

  const [
    invoiceResponse,
    clientResponse,
    paymentResponse,
    activityResponse,
    notificationResponse,
  ] = await Promise.allSettled([
      getAllInvoice({ page: 1, limit: 4, search }),
      getAllClient({ page: 1, limit: 4, search }),
      getPayments({ page: 1, limit: 4, search }),
      getActivities({ page: 1, limit: 4, search }),
      getNotifications(1, false, 4, search),
    ]);

  const groups: GlobalSearchGroup[] = [];
  const pages = pageMatches(search);

  if (pages.length) groups.push({ label: "Pages", items: pages.slice(0, 4) });

  if (invoiceResponse.status === "fulfilled") {
    const items = invoiceResponse.value.data.invoices.map((invoice) => ({
      id: invoice.id,
      title:
        invoice.invRef ||
        `${invoice.businessSnapshot.invoicePrefix}${invoice.number}`,
      subtitle: `${invoice.title} · ${invoice.clientSnapshot.name} · ${invoice.status.replaceAll("_", " ")}`,
      href: `/Invoices/${encodeURIComponent(invoice.id)}`,
    }));
    if (items.length) groups.push({ label: "Invoices", items });
  }

  if (clientResponse.status === "fulfilled") {
    const items = clientResponse.value.clients.map((client) => ({
      id: client.id,
      title: client.name,
      subtitle: client.email,
      href: `/Clients?search=${encodeURIComponent(client.name)}`,
    }));
    if (items.length) groups.push({ label: "Clients", items });
  }

  if (paymentResponse.status === "fulfilled") {
    const items = paymentResponse.value.data.map((payment) => ({
      id: payment.id,
      title: payment.reference,
      subtitle: `${payment.invoice.invRef || payment.invoice.number} · ${payment.invoice.clientSnapshot.name} · ${formatMoney(payment.amount, payment.invoice.businessSnapshot.currency || "NGN")}`,
      href: `/Payments?search=${encodeURIComponent(payment.reference)}`,
    }));
    if (items.length) groups.push({ label: "Payments", items });
  }

  if (activityResponse.status === "fulfilled") {
    const items = activityResponse.value.activities.map((activity) => ({
      id: activity.id,
      title: activity.description,
      subtitle: activity.type.replaceAll("_", " "),
      href: `/Activity?search=${encodeURIComponent(activity.description)}`,
    }));
    if (items.length) groups.push({ label: "Activity", items });
  }

  if (notificationResponse.status === "fulfilled") {
    const items = notificationResponse.value.data.map((notification) => ({
      id: notification.id,
      title: notification.title,
      subtitle: notification.message,
      href: notification.actionUrl?.startsWith("/")
        ? notification.actionUrl
        : "/Notifications",
    }));
    if (items.length) groups.push({ label: "Notifications", items });
  }

  if (groups.length === 0) {
    const errors = [
      invoiceResponse,
      clientResponse,
      paymentResponse,
      activityResponse,
      notificationResponse,
    ];
    const firstError = errors.find((result) => result.status === "rejected");
    if (firstError?.status === "rejected") throw firstError.reason;
  }

  return groups;
}
