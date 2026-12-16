export default function LoadingProducts() {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8 p-8 rounded-4xl glass-panel">
        <div className="h-9 bg-white/60 rounded-full w-48 mb-3 animate-pulse"></div>
        <div className="h-5 bg-white/50 rounded-full w-72 animate-pulse"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="glass-card rounded-4xl overflow-hidden h-80 flex flex-col p-3"
          >
            <div className="h-48 w-full bg-white/55 rounded-3xl animate-pulse"></div>
            <div className="p-3 flex flex-col grow gap-3">
              <div className="h-5 bg-white/60 rounded-full w-full animate-pulse"></div>
              <div className="h-5 bg-white/50 rounded-full w-2/3 animate-pulse"></div>
              <div className="mt-auto h-7 bg-white/65 rounded-full w-1/3 animate-pulse"></div>
              <div className="h-6 bg-white/50 rounded-full w-1/2 animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
