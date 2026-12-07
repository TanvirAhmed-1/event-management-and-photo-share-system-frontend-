import { Loader2, Sparkles } from "lucide-react";

/**
 * Shared route transition loading indicator matching Eventora's brand styling.
 */
export default function Loading() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center gap-3 px-4 py-16 bg-[#F8FAFC]">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#172554] to-[#7C3AED] text-white flex items-center justify-center shadow-lg shadow-[#7C3AED]/20">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172554]">
        <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
        <span>Loading Eventora...</span>
      </div>
    </div>
  );
}
