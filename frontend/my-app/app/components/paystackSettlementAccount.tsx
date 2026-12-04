"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useActionFeedback } from "../context/actionFeedback";
import {
  connectPaystackAccount,
  disconnectPaystackAccount,
  getPaystackBanks,
  resolvePaystackBankAccount,
  type UserSettings,
} from "../services/settingsApi";
import { userSettingsQueryKey } from "../Settings/useUserSettings";
import SettingsHeader from "./settingsHeader";
import SearchableSelect from "./searchableSelect";

export default function PaystackSettlementAccount({
  settings,
}: {
  settings?: UserSettings;
}) {
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [verifiedName, setVerifiedName] = useState("");
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const banks = useQuery({
    queryKey: ["paystack", "banks"],
    queryFn: getPaystackBanks,
    enabled: !settings?.paystackConnected,
    staleTime: 60 * 60 * 1000,
  });
  const uniqueBanks = [
    ...new Map((banks.data ?? []).map((bank) => [bank.code, bank])).values(),
  ];

  const resolveAccount = useMutation({
    mutationFn: resolvePaystackBankAccount,
    onSuccess: (account) => setVerifiedName(account.account_name),
    onError: (error) =>
      notify({
        tone: "error",
        title: "Account could not be verified",
        description: error instanceof Error ? error.message : "Check the details and try again.",
      }),
  });

  const connect = useMutation({
    mutationFn: connectPaystackAccount,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userSettingsQueryKey });
      setVerifiedName("");
      notify({
        tone: "success",
        title: "Settlement account connected",
        description: "Online invoice payments will settle to this account.",
      });
    },
    onError: (error) =>
      notify({
        tone: "error",
        title: "Could not connect settlement account",
        description: error instanceof Error ? error.message : "Please try again.",
      }),
  });

  const disconnect = useMutation({
    mutationFn: disconnectPaystackAccount,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userSettingsQueryKey });
      notify({
        tone: "success",
        title: "Online payments disconnected",
        description: "Invoices will show manual payment instructions only.",
      });
    },
    onError: (error) =>
      notify({
        tone: "error",
        title: "Could not disconnect account",
        description: error instanceof Error ? error.message : "Please try again.",
      }),
  });

  function updateBank(code: string) {
    setBankCode(code);
    setVerifiedName("");
  }

  function updateAccountNumber(value: string) {
    setAccountNumber(value.replace(/\D/g, "").slice(0, 10));
    setVerifiedName("");
  }

  function verify() {
    resolveAccount.mutate({ bankCode, accountNumber });
  }

  function confirmConnection() {
    connect.mutate({ bankCode, accountNumber, expectedAccountName: verifiedName });
  }

  return (
    <section className="mt-8 border-t border-border pt-6">
      <SettingsHeader
        title="Paystack settlement account"
        desc="Clients can pay online, and Paystack will settle the funds to this bank account. Settled does not take a transaction share."
      />

      {settings?.paystackConnected ? (
        <div className="mt-4 flex flex-col gap-4 border border-border bg-secondary/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-white">
              {settings.accountName || "Settlement account connected"}
            </p>
            <p className="mt-1 text-xs text-muted">
              {settings.bankName} ···· {settings.accountNumber?.slice(-4)}
            </p>
            <p className="mt-2 text-[11px] text-primary">
              Online invoice payments are enabled
            </p>
          </div>
          <button
            type="button"
            onClick={() => disconnect.mutate()}
            disabled={disconnect.isPending}
            className="border border-border px-3 py-2 text-xs text-muted transition-colors hover:text-white disabled:opacity-50"
          >
            {disconnect.isPending ? "Disconnecting..." : "Disconnect"}
          </button>
        </div>
      ) : (
        <div className="mt-4 max-w-xl space-y-4 border border-border bg-secondary/30 p-4">
          {banks.isError ? (
            <p role="alert" className="text-xs text-red-300">
              Could not load the bank list. {banks.error.message}
            </p>
          ) : (
            <>
              <label className="block">
                <span className="label">Bank</span>
                <SearchableSelect
                  ariaLabel="Bank"
                  value={bankCode}
                  onChange={updateBank}
                  options={uniqueBanks.map((bank) => ({
                    value: bank.code,
                    label: bank.name,
                  }))}
                  placeholder="Choose a bank"
                  searchPlaceholder="Search banks..."
                  emptyMessage="No matching banks."
                  isLoading={banks.isLoading}
                  disabled={banks.isError}
                />
              </label>
              <label className="block">
                <span className="label">Account number</span>
                <input
                  value={accountNumber}
                  onChange={(event) => updateAccountNumber(event.target.value)}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="10-digit account number"
                  className="input rounded-none"
                />
              </label>
              {verifiedName && (
                <div className="border border-primary/25 bg-primary/5 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Verified account name
                  </p>
                  <p className="mt-1 text-sm text-white">{verifiedName}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {!verifiedName ? (
                  <button
                    type="button"
                    onClick={verify}
                    disabled={!bankCode || accountNumber.length !== 10 || resolveAccount.isPending}
                    className="border border-border px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {resolveAccount.isPending ? "Verifying..." : "Verify account"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={confirmConnection}
                    disabled={connect.isPending}
                    className="bg-primary px-4 py-2.5 text-xs font-semibold text-secondary transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {connect.isPending ? "Connecting..." : "Connect account"}
                  </button>
                )}
              </div>
              <p className="text-[11px] leading-5 text-muted">
                Confirm the verified account name carefully. Paystack deducts its processing fee from the payment recipient’s settlement.
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
