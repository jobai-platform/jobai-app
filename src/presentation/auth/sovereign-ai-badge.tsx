import { ShieldCheck } from "lucide-react";

export function SovereignAIBadge() {
  return (
    <div
      className="mb-5 inline-flex max-w-full items-center gap-2 rounded-[8px] border border-primary/20 bg-white px-3 py-2 text-[12px] font-medium tracking-[-0.005em] text-[#315347] shadow-[0_10px_28px_rgba(26,26,26,0.06)]"
      data-testid="sovereign-ai-badge"
    >
      <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
      <span>Swiss Sovereign AI · données contrôlées en Suisse · nLPD</span>
    </div>
  );
}
