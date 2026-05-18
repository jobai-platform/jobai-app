export default function Loading() {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#050507] text-white">
      <div className="flex min-w-64 flex-col items-center gap-5">
        <div className="grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-white/10 text-sm font-black">
          S
        </div>
        <div className="h-1 w-56 overflow-hidden rounded-full bg-white/15">
          <div className="page-loading-bar h-full w-1/2 rounded-full bg-[#fbfaed]" />
        </div>
        <span className="sr-only" role="status">
          Chargement de la page
        </span>
      </div>
    </div>
  );
}
