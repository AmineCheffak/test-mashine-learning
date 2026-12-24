import { ShieldCheck } from "lucide-react";

export default function Header() {
  return (
    <header className="relative z-10 border-b border-[#e5e5e5] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0e0e0e] text-white">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              SpamShield
            </h2>
            <p className="text-xs text-[#737373]">
              Intelligent Message Security
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-[#e5e5e5] px-4 py-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-black" />
          <span className="text-xs font-semibold">AI ENGINE ONLINE</span>
        </div>
      </div>
    </header>
  );
}