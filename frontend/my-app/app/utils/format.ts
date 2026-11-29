export const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const formatMoney = (amount: number | string, currency: string) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(
    Number(amount),
  );
