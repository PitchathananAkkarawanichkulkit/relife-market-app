export default function LoadingProducts() {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <div className="h-9 bg-slate-200 rounded-md w-48 mb-3 animate-pulse"></div>
          <div className="h-5 bg-slate-200 rounded-md w-72 animate-pulse"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm h-80 flex flex-col border border-slate-100/50">
            {/* Image Skeleton */}
            <div className="h-48 w-full bg-slate-200 animate-pulse"></div>
            
            {/* Content Skeleton */}
            <div className="p-5 flex flex-col grow gap-3">
              <div className="h-5 bg-slate-200 rounded-md w-full animate-pulse"></div>
              <div className="h-5 bg-slate-200 rounded-md w-2/3 animate-pulse"></div>
              
              <div className="mt-auto h-7 bg-slate-200 rounded-md w-1/3 animate-pulse"></div>
              
              <div className="flex flex-col gap-2 mt-2">
                <div className="h-4 bg-slate-200 rounded-md w-1/2 animate-pulse"></div>
                <div className="h-4 bg-slate-200 rounded-md w-2/5 animate-pulse"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
