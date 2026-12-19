export default function LoadingProducts() {
  return (
    <div className="space-y-6">
      <div className="brutal-card-blue rounded-3xl p-8 h-36 animate-pulse"></div>
      <div className="brutal-card-yellow rounded-3xl p-5 h-32 animate-pulse"></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="brutal-card rounded-3xl overflow-hidden flex flex-col p-3.5"
          >
            <div className="aspect-square w-full bg-[#e2e8f0] rounded-2xl animate-pulse"></div>
            <div className="px-1 pt-4 pb-1 flex flex-col grow gap-3">
              <div className="h-4 bg-[#e2e8f0] rounded-full w-4/5 animate-pulse"></div>
              <div className="flex justify-between items-center mt-2">
                <div className="h-6 bg-[#dbeafe] rounded-full w-1/3 animate-pulse"></div>
                <div className="w-8 h-8 bg-[#e2e8f0] rounded-full animate-pulse"></div>
              </div>
              <div className="h-6 bg-[#f1f5f9] rounded-full w-2/5 animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
