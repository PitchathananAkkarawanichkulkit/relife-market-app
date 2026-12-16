export default function LoadingProductDetail() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="h-9 glass-pill rounded-full w-44 animate-pulse"></div>

      <div className="glass-panel rounded-[2.25rem] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-white/30 flex items-center justify-center p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/60 min-h-100 md:min-h-125">
            <div className="w-full h-full bg-white/55 rounded-3xl animate-pulse min-h-75"></div>
          </div>

          <div className="p-8 md:p-12 flex flex-col gap-5">
            <div className="flex justify-between items-center">
              <div className="h-7 bg-white/60 rounded-full w-28 animate-pulse"></div>
              <div className="h-5 bg-white/50 rounded-full w-32 animate-pulse"></div>
            </div>

            <div className="h-10 bg-white/65 rounded-full w-full animate-pulse"></div>
            <div className="h-10 bg-white/55 rounded-full w-4/5 animate-pulse"></div>
            <div className="h-12 bg-violet-200/60 rounded-full w-1/3 animate-pulse mt-2"></div>

            <div className="glass-card rounded-3xl p-5 space-y-3 mt-4 grow">
              <div className="h-4 bg-white/60 rounded-full w-24 animate-pulse"></div>
              <div className="h-4 bg-white/55 rounded-full w-full animate-pulse"></div>
              <div className="h-4 bg-white/55 rounded-full w-5/6 animate-pulse"></div>
            </div>

            <div className="h-14 bg-violet-300/60 rounded-full w-full animate-pulse mt-auto"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
