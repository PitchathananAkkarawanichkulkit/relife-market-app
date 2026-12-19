export default function LoadingProductDetail() {
  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="h-9 bg-white border-2 border-[#0f172a] rounded-full w-48 animate-pulse"></div>

      <div className="brutal-panel rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="rounded-3xl border-2 border-[#0f172a] bg-[#f8fafc] p-6 min-h-96">
            <div className="w-full h-full bg-[#e2e8f0] rounded-2xl animate-pulse min-h-72"></div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex justify-between">
              <div className="h-6 bg-[#e2e8f0] rounded-full w-28 animate-pulse"></div>
              <div className="h-4 bg-[#e2e8f0] rounded-full w-24 animate-pulse"></div>
            </div>
            <div className="h-8 bg-[#e2e8f0] rounded-xl w-5/6 animate-pulse"></div>
            <div className="h-9 bg-[#dbeafe] rounded-xl w-1/3 animate-pulse"></div>
            <div className="bg-[#f8fafc] border-2 border-[#0f172a] rounded-2xl p-4 space-y-2.5 grow">
              <div className="h-4 bg-[#e2e8f0] rounded w-full animate-pulse"></div>
              <div className="h-4 bg-[#e2e8f0] rounded w-full animate-pulse"></div>
              <div className="h-4 bg-[#e2e8f0] rounded w-2/3 animate-pulse"></div>
            </div>
            <div className="h-12 bg-[#dbeafe] border-2 border-[#0f172a] rounded-full w-full animate-pulse mt-auto"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
