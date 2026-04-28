import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  canPreviousPage: boolean;
  canNextPage: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
  currentPage: number;
}

export function Pagination({
  canPreviousPage,
  canNextPage,
  onPreviousPage,
  onNextPage,
  currentPage,
}: PaginationProps) {
  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-6 mt-16 pb-12">
      <div className="flex items-center gap-3">
        <button
          onClick={onPreviousPage}
          disabled={!canPreviousPage}
          className={`h-14 w-14 rounded-[24px] flex items-center justify-center border transition-all duration-300 ${
            canPreviousPage
              ? "bg-white border-stone-200 text-stone-900 hover:border-amber-500 hover:text-amber-600 active:scale-90 shadow-sm"
              : "bg-stone-50 border-stone-100 text-stone-300 cursor-not-allowed opacity-50"
          }`}
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div className="bg-stone-900 px-8 h-14 rounded-[24px] flex items-center justify-center shadow-xl border border-white/5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-amber-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500 opacity-10" />
          <span className="text-[11px] font-black uppercase tracking-[0.3em] text-white relative z-10">
            Page <span className="text-amber-500 ml-1">{currentPage + 1}</span>
          </span>
        </div>

        <button
          onClick={onNextPage}
          disabled={!canNextPage}
          className={`h-14 w-14 rounded-[24px] flex items-center justify-center border transition-all duration-300 ${
            canNextPage
              ? "bg-white border-stone-200 text-stone-900 hover:border-amber-500 hover:text-amber-600 active:scale-90 shadow-sm"
              : "bg-stone-50 border-stone-100 text-stone-300 cursor-not-allowed opacity-50"
          }`}
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
      
      {!canNextPage && (
        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-stone-300 italic animate-pulse">Fin des archives</p>
      )}
    </div>
  );
}
