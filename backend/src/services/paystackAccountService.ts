import AppError from "../utils/appError.ts";

const PAYSTACK_URL = "https://api.paystack.co";

type PaystackEnvelope<T> = {
  status: boolean;
  message: string;
  data: T;
};

type Bank = { name: string; code: string };
type ResolvedAccount = { account_name: string; bank_id: number };
type Subaccount = { subaccount_code: string; active: boolean };

async function paystackRequest<T>(path: string, init: RequestInit = {}) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) throw new AppError("Paystack is not configured", 503);

  let response: Response;
  try {
    response = await fetch(`${PAYSTACK_URL}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
    });
  } catch {
    throw new AppError("Could not reach Paystack. Please try again.", 502);
  }

  const result = (await response
    .json()
    .catch(() => null)) as PaystackEnvelope<T> | null;
  if (!response.ok || !result?.status) {
    throw new AppError(result?.message || "Paystack request failed", 502);
  }
  return result.data;
}

export async function listPaystackBanks() {
  const banks = await paystackRequest<Bank[]>(
    "/bank?country=nigeria&perPage=100",
  );
  const uniqueBanks = new Map<string, Bank>();
  for (const bank of banks) {
    if (bank.name && bank.code && !uniqueBanks.has(bank.code)) {
      uniqueBanks.set(bank.code, bank);
    }
  }
  return [...uniqueBanks.values()].map(({ name, code }) => ({ name, code }));
}

export function resolvePaystackAccount(
  bankCode: string,
  accountNumber: string,
) {
  const query = new URLSearchParams({
    account_number: accountNumber,
    bank_code: bankCode,
  });
  return paystackRequest<ResolvedAccount>(`/bank/resolve?${query.toString()}`);
}

type SubaccountInput = {
  businessName: string;
  bankCode: string;
  accountNumber: string;
  email: string;
  name: string;
  phone?: string | null;
};

export async function savePaystackSubaccount(
  input: SubaccountInput,
  existingCode?: string | null,
) {
  const body = {
    business_name: input.businessName,
    settlement_bank: input.bankCode,
    account_number: input.accountNumber,
    percentage_charge: 0,
    primary_contact_email: input.email,
    primary_contact_name: input.name,
    ...(input.phone ? { primary_contact_phone: input.phone } : {}),
    description: "Settled invoice payment settlement",
  };

  if (existingCode) {
    const updated = await paystackRequest<Subaccount>(
      `/subaccount/${encodeURIComponent(existingCode)}`,
      { method: "PUT", body: JSON.stringify({ ...body, active: true }) },
    );
    return updated.subaccount_code || existingCode;
  }

  const created = await paystackRequest<Subaccount>("/subaccount", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return created.subaccount_code;
}

export async function deactivatePaystackSubaccount(code: string) {
  await paystackRequest<Subaccount>(`/subaccount/${encodeURIComponent(code)}`, {
    method: "PUT",
    body: JSON.stringify({ active: false }),
  });
}
