import { ShieldCheck, BrainCircuit } from "lucide-react";

export default function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
      <div className="absolute -left-48 top-40 h-[450px] w-[450px] rounded-full bg-black/5 blur-[120px]" />

      <div className="absolute -right-48 top-20 h-[450px] w-[450px] rounded-full bg-black/10 blur-[120px]" />

      <ShieldCheck className="absolute right-[7%] top-[20%] h-64 w-64 text-black/0.035" />

      <BrainCircuit className="absolute bottom-[8%] left-[4%] h-72 w-72 text-black/0.025" />
    </div>
  );
}