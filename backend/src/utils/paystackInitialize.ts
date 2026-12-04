import AppError from "./appError.ts";

const PAYSTACK_URL = "https://api.paystack.co";

export async function paystackInitialize(
  email: string,
  amount: number,
  currency: string,
  reference: string,
  subaccountCode: string,
) {
  const res = await fetch(`${PAYSTACK_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount,
      currency,
      reference,
      subaccount: subaccountCode,
      bearer: "subaccount",
    }),
  });

  const data = await res.json();

  if (!data.status) throw new AppError(data.message, 400);

  return data;
}
