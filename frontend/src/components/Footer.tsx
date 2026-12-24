import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mx-auto mt-16 flex max-w-5xl flex-col items-center justify-between gap-5 border-t border-[#e5e5e5] py-8 text-xs text-[#737375] sm:flex-row">
      <div className="flex items-center gap-2">
        <ShieldCheck size={18} className="text-black" />
        <span className="font-bold text-[#0e0e0e]">SpamShield AI</span>
      </div>

      <p>Built with Machine Learning, FastAPI & React</p>

      <div className="flex items-center gap-2">
        <span>Powered by</span>
        <span className="font-semibold text-black">
          Scikit-learn
        </span>
      </div>
    </footer>
  );
}