"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, Mail, Share2 } from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";

type ShareOption = {
  label: string;
  href: (url: string, message: string) => string;
};

type NavigatorWithOptionalShare = Omit<Navigator, "share"> & {
  share?: Navigator["share"];
};

function getNativeShare() {
  if (typeof navigator === "undefined") return undefined;
  return (navigator as NavigatorWithOptionalShare).share;
}

const shareOptions: ShareOption[] = [
  {
    label: "WhatsApp",
    href: (url, message) =>
      `https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`,
  },
  {
    label: "Email",
    href: (url, message) =>
      `mailto:?subject=${encodeURIComponent("Invoice")}&body=${encodeURIComponent(`${message}\n\n${url}`)}`,
  },
  {
    label: "Telegram",
    href: (url, message) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`,
  },
  {
    label: "X / Twitter",
    href: (url, message) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(url)}`,
  },
];

export default function PublicInvoiceShare({
  title,
  invoiceRef,
  publicUrl,
}: {
  title: string;
  invoiceRef: string;
  publicUrl?: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useClickOutside(() => setOpen(false), open);

  const getShareContent = () => ({
    url: publicUrl
      ? new URL(publicUrl, window.location.origin).toString()
      : window.location.href,
    message: `Invoice ${invoiceRef}: ${title}`,
  });

  async function shareNatively() {
    const nativeShare = getNativeShare();
    if (typeof nativeShare !== "function") return;
    const content = getShareContent();
    try {
      await nativeShare.call(navigator, {
        title: content.message,
        text: content.message,
        url: content.url,
      });
      setOpen(false);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
  }

  async function copyLink() {
    try {
      const url = publicUrl
        ? new URL(publicUrl, window.location.origin).toString()
        : window.location.href;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => {
          if (typeof getNativeShare() === "function") {
            void shareNatively();
          } else {
            setOpen((value) => !value);
          }
        }}
        className="inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/5"
      >
        <Share2 size={14} /> Share
      </button>
      <button
        type="button"
        aria-label="Choose a sharing option"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="-ml-2 border-y border-r border-border px-2 py-2 text-muted transition-colors hover:bg-white/5 hover:text-white"
      >
        <ChevronDown size={14} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-52 border border-border bg-card p-1 shadow-xl"
        >
          {typeof getNativeShare() === "function" && (
            <button
              type="button"
              role="menuitem"
              onClick={shareNatively}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs text-white hover:bg-white/5"
            >
              <Share2 size={14} /> More apps and devices
            </button>
          )}
          {shareOptions.map((option) => {
            const { url, message } = getShareContent();
            return (
              <a
                key={option.label}
                role="menuitem"
                href={option.href(url, message)}
                target={option.label === "Email" ? undefined : "_blank"}
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-xs text-white hover:bg-white/5"
              >
                {option.label === "Email" ? (
                  <Mail size={14} />
                ) : (
                  <Share2 size={14} />
                )}
                {option.label}
              </a>
            );
          })}
          <button
            type="button"
            role="menuitem"
            onClick={copyLink}
            className="flex w-full items-center gap-2 border-t border-border px-3 py-2.5 text-left text-xs text-muted hover:bg-white/5 hover:text-white"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Link copied" : "Copy invoice link"}
          </button>
          <p className="px-3 pb-2 pt-1 text-[10px] leading-4 text-muted">
            TikTok sharing is available through “More apps and devices” when
            your browser or device offers it.
          </p>
        </div>
      )}
    </div>
  );
}
