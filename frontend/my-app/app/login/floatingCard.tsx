import { Send, Eye, BadgeCheck, BookCheck } from "lucide-react";

const events = [
  {
    label: "Invoice sent",
    sub: "To Adaeze Okafor",
    icon: Send,
    tone: "bg-sky-500/15 text-sky-300",
    pos: "-top-10 left-10",
    delay: "0s",
  },
  {
    label: "Invoice viewed",
    sub: "Opened just now",
    icon: Eye,
    tone: "bg-white/10 text-white",
    pos: "top-50 -right-40",
    delay: "0.7s",
  },
  {
    label: "Payment received",
    sub: "₦450,000 · Bank transfer",
    icon: BadgeCheck,
    tone: "bg-emerald-500/15 text-emerald-300",
    pos: "-bottom-0 left-0",
    delay: "1.4s",
  },
  {
    label: "Payment recorded",
    sub: "Invoice #0042 is settled",
    icon: BookCheck,
    tone: "bg-amber-400/15 text-amber-300",
    pos: "-bottom-20 -right-40",
    delay: "2.1s",
  },
];

function FloatingCard() {
  return (
    <>
      {events.map((e) => {
        const Icon = e.icon;
        return (
          <div
            key={e.label}
            style={{ animationDelay: e.delay }}
            className={`absolute ${e.pos} flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1b1f28]/95 py-2.5 pr-5 pl-2.5 shadow-2xl shadow-black/40 backdrop-blur animate-[drop_8s_cubic-bezier(.2,.9,.3,1)_infinite_backwards] motion-reduce:animate-none`}
          >
            <span
              className={`grid size-10 place-items-center rounded-xl ${e.tone}`}
            >
              <Icon className="size-5" strokeWidth={1.75} />
            </span>
            <div className="leading-tight">
              <p className="font-unbounded text-[13px]">{e.label}</p>
              <p className="mt-0.5 text-xs text-white/50">{e.sub}</p>
            </div>
          </div>
        );
      })}
    </>
  );
}

export default FloatingCard;
