import {
  ScanSearch,
  Eraser,
  Mail,
} from "lucide-react";

interface Props {
  message: string;
  loading: boolean;
  onMessageChange: (value: string) => void;
  onSubmit: () => void;
}

const examples = [
  {
    title: "Potential spam",
    message: "Congratulations! You won a free iPhone. Claim now!",
  },
  {
    title: "Normal message",
    message: "Hey, are we meeting tomorrow?",
  },
];

export default function MessageForm({
  message,
  loading,
  onMessageChange,
  onSubmit,
}: Props) {
  return (
    <section className="relative flex-1 overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-sm sm:p-7">
      <Mail
        size={130}
        className="pointer-events-none absolute -right-8 -top-8 text-black/[0.045]"
      />

      <div className="relative mb-7 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-black text-white">
          <ScanSearch size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold">Message Analyzer</h2>
          <p className="text-sm text-[#737373]">
            Analyze your message content
          </p>
        </div>
      </div>

      <label className="mb-3 block text-sm font-semibold">
        Your message
      </label>

      <textarea
        value={message}
        onChange={(e) => onMessageChange(e.target.value)}
        placeholder="Paste your message here..."
        maxLength={5000}
        rows={7}
        className="w-full resize-none rounded-xl border border-[#e5e5e5] bg-white p-4 text-sm leading-6 outline-none transition focus:border-black focus:bg-white focus:ring-2 focus:ring-black/5"
      />

      <div className="mt-3 flex justify-between text-xs text-[#737373]">
        <span>Maximum 5000 characters</span>
        <span className="font-mono">{message.length}/5000</span>
      </div>

      <button
        onClick={onSubmit}
        disabled={!message.trim() || loading}
        className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-black px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? (
          <>
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Analyzing...
          </>
        ) : (
          <>
            <ScanSearch size={19} />
            Analyze Message
          </>
        )}
      </button>

      <div className="mt-8 border-t border-[#e5e5e7] pt-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail size={17} className="text-black" />
            <h3 className="text-sm font-bold">Try an example</h3>
          </div>

          <button
            onClick={() => onMessageChange("")}
            className="flex items-center gap-1 text-xs text-[#737375] hover:text-black"
          >
            <Eraser size={14} />
            Clear
          </button>
        </div>

        <div className="space-y-3">
          {examples.map((example) => (
            <button
              key={example.title}
              onClick={() => onMessageChange(example.message)}
              className="group w-full rounded-xl border border-[#e5e5e5] p-4 text-left transition hover:border-black/40 hover:bg-white/5"
            >
              <p className="mb-2 text-xs font-bold text-black">
                {example.title}
              </p>
              <p className="text-sm leading-6 text-[#737375] group-hover:text-black">
                {example.message}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}