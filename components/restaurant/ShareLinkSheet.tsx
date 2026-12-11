"use client";

import { Check, Copy, Mail, MessageCircle, Share2, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "@/lib/toast";

type ShareLinkSheetProps = {
  open: boolean;
  onClose: () => void;
  url: string;
  title: string;
  text?: string;
};

function encoded(url: string, text: string) {
  return {
    url: encodeURIComponent(url),
    text: encodeURIComponent(text),
    both: encodeURIComponent(`${text} ${url}`.trim()),
  };
}

function isMobileDevice() {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

/** Try an app deep link, then fall back to the web share URL. */
function openAppThenWeb(appUrl: string, webUrl: string) {
  if (!isMobileDevice()) {
    window.open(webUrl, "_blank", "noopener,noreferrer");
    return;
  }
  const started = Date.now();
  window.location.href = appUrl;
  window.setTimeout(() => {
    // If the app opened, the page is usually backgrounded; if not, open web.
    if (document.visibilityState === "visible" && Date.now() - started < 1800) {
      window.open(webUrl, "_blank", "noopener,noreferrer");
    }
  }, 900);
}

async function copyText(value: string) {
  await navigator.clipboard.writeText(value);
}

function BrandIcon({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-6 w-6 ${className}`} aria-hidden fill="currentColor">
      {children}
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <BrandIcon className="text-white">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </BrandIcon>
  );
}

function TelegramIcon() {
  return (
    <BrandIcon className="text-white">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </BrandIcon>
  );
}

function FacebookIcon() {
  return (
    <BrandIcon className="text-white">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </BrandIcon>
  );
}

function XIcon() {
  return (
    <BrandIcon className="text-white">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </BrandIcon>
  );
}

function InstagramIcon() {
  return (
    <BrandIcon className="text-white">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </BrandIcon>
  );
}

type ChannelId =
  | "whatsapp"
  | "telegram"
  | "facebook"
  | "instagram"
  | "x"
  | "sms"
  | "email"
  | "copy";

const CHANNELS: Array<{
  id: ChannelId;
  label: string;
  shell: string;
  action: "href" | "handler" | "copy";
  href?: (url: string, text: string) => string;
  icon: (copied?: boolean) => ReactNode;
}> = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    shell: "bg-[#25D366]",
    action: "href",
    href: (url, text) => `https://wa.me/?text=${encoded(url, text).both}`,
    icon: () => <WhatsAppIcon />,
  },
  {
    id: "telegram",
    label: "Telegram",
    shell: "bg-[#229ED9]",
    action: "handler",
    icon: () => <TelegramIcon />,
  },
  {
    id: "facebook",
    label: "Facebook",
    shell: "bg-[#1877F2]",
    action: "href",
    href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encoded(url, "").url}`,
    icon: () => <FacebookIcon />,
  },
  {
    id: "instagram",
    label: "Instagram",
    shell: "bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#515BD4]",
    action: "handler",
    icon: () => <InstagramIcon />,
  },
  {
    id: "x",
    label: "X",
    shell: "bg-[#111111]",
    action: "handler",
    icon: () => <XIcon />,
  },
  {
    id: "sms",
    label: "Messages",
    shell: "bg-[#34C759]",
    action: "href",
    href: (url, text) => `sms:?&body=${encoded(url, text).both}`,
    icon: () => <MessageCircle className="h-6 w-6 text-white" strokeWidth={2} />,
  },
  {
    id: "email",
    label: "Email",
    shell: "bg-[#EA4335]",
    action: "href",
    href: (url, text) =>
      `mailto:?subject=${encoded(url, text).text}&body=${encoded(url, text).both}`,
    icon: () => <Mail className="h-6 w-6 text-white" strokeWidth={2} />,
  },
  {
    id: "copy",
    label: "Copy link",
    shell: "bg-[#1C1410]",
    action: "copy",
    icon: (copied) =>
      copied ? (
        <Check className="h-6 w-6 text-emerald-400" strokeWidth={2.5} />
      ) : (
        <Copy className="h-6 w-6 text-white" strokeWidth={2} />
      ),
  },
];

export function ShareLinkSheet({ open, onClose, url, title, text }: ShareLinkSheetProps) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const message = text || title;

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const markCopied = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const copy = async () => {
    try {
      await copyText(url);
      markCopied();
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link.");
    }
  };

  const shareNative = async () => {
    if (!navigator.share) {
      await copy();
      return;
    }
    try {
      await navigator.share({ title, text: message, url });
      onClose();
    } catch {
      // user cancelled
    }
  };

  const shareInstagram = async () => {
    try {
      await copyText(url);
      markCopied();
      toast.success("Link copied — paste it in Instagram");
    } catch {
      toast.error("Could not copy the link.");
      // return;
    }
    window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    onClose();
  };

  /** Telegram chat picker with the link attached. */
  const shareTelegram = () => {
    const { url: u, text: t } = encoded(url, message);
    openAppThenWeb(`tg://msg_url?url=${u}&text=${t}`, `https://t.me/share/url?url=${u}&text=${t}`);
    onClose();
  };

  /**
   * X does not expose a contact/DM picker for arbitrary shares.
   * Best available: compose a post with the link (and copy so they can paste into a DM).
   */
  const shareX = async () => {
    try {
      await copyText(url);
      markCopied();
    } catch {
      // still open compose
    }
    const { url: u, text: t } = encoded(url, message);
    const web = `https://twitter.com/intent/tweet?url=${u}&text=${t}`;
    // Mobile app compose when possible
    openAppThenWeb(`twitter://post?message=${encoded(url, message).both}`, web);
    toast.success("Link copied — post it, or paste into an X message");
    onClose();
  };

  const runHandler = (id: ChannelId) => {
    if (id === "instagram") void shareInstagram();
    else if (id === "telegram") shareTelegram();
    else if (id === "x") void shareX();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-3xl border border-[#E7DDD2] bg-white shadow-2xl sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Share delivery link"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#F0E8DF] px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C4622D]">
              Share
            </p>
            <h2 className="mt-1 truncate text-base font-semibold text-[#1C1410]">{title}</h2>
            <p className="mt-1 truncate font-mono text-[11px] text-[#8A7366]">{url}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E7DDD2] bg-white text-[#6B5A50]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 px-4 py-4">
          {CHANNELS.map((channel) => {
            const common =
              "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-transparent px-1.5 py-2.5 text-center transition hover:border-[#E7DDD2] hover:bg-[#FBF8F4]";
            const icon = (
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm ${channel.shell}`}
              >
                {channel.icon(copied)}
              </span>
            );

            if (channel.action === "copy") {
              return (
                <button key={channel.id} type="button" onClick={() => void copy()} className={common}>
                  {icon}
                  <span className="text-[11px] font-semibold text-[#1C1410]">{channel.label}</span>
                </button>
              );
            }

            if (channel.action === "handler") {
              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => runHandler(channel.id)}
                  className={common}
                >
                  {icon}
                  <span className="text-[11px] font-semibold text-[#1C1410]">{channel.label}</span>
                </button>
              );
            }

            const href = channel.href?.(url, message) || "#";
            return (
              <a
                key={channel.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${common} no-underline`}
                onClick={onClose}
              >
                {icon}
                <span className="text-[11px] font-semibold text-[#1C1410]">{channel.label}</span>
              </a>
            );
          })}
        </div>



        {canNativeShare ? (
          <div className="border-t border-[#F0E8DF] px-4 py-3">
            <button
              type="button"
              onClick={() => void shareNative()}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-[#1C1410] text-sm font-semibold text-white"
            >
              <Share2 className="h-4 w-4" />
              More share options
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
