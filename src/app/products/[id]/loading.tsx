export default function LoadingProductDetail() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Back link skeleton */}
      <div className="h-5 bg-slate-200 rounded-md w-40 animate-pulse"></div>
      
      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image Skeleton */}
          <div className="bg-slate-50 flex items-center justify-center p-8 md:p-12 border-b md:border-b-0 md:border-r border-slate-100 min-h-100 md:min-h-125">
            <div className="w-full h-full bg-slate-200 rounded-2xl animate-pulse min-h-75"></div>
          </div>

          {/* Details Skeleton */}
          <div className="p-8 md:p-12 flex flex-col gap-6">
            <div className="flex justify-between items-center mb-2">
              <div className="h-6 bg-slate-200 rounded-full w-24 animate-pulse"></div>
              <div className="h-4 bg-slate-200 rounded-md w-32 animate-pulse"></div>
            </div>
            
            <div className="h-10 bg-slate-200 rounded-md w-full animate-pulse"></div>
            <div className="h-10 bg-slate-200 rounded-md w-4/5 animate-pulse"></div>
            
            <div className="h-12 bg-indigo-100 rounded-md w-1/3 animate-pulse mt-4"></div>
            
            <div className="space-y-4 mb-10 grow mt-8">
              <div className="h-5 bg-slate-200 rounded-md w-24 animate-pulse mb-4"></div>
              <div className="h-4 bg-slate-200 rounded-md w-full animate-pulse"></div>
              <div className="h-4 bg-slate-200 rounded-md w-full animate-pulse"></div>
              <div className="h-4 bg-slate-200 rounded-md w-3/4 animate-pulse"></div>
              
              <div className="grid grid-cols-2 gap-4 pt-8 border-t border-slate-100 mt-8">
                <div>
                  <div className="h-4 bg-slate-200 rounded-md w-20 animate-pulse mb-2"></div>
                  <div className="h-5 bg-slate-200 rounded-md w-32 animate-pulse"></div>
                </div>
                <div>
                  <div className="h-4 bg-slate-200 rounded-md w-20 animate-pulse mb-2"></div>
                  <div className="h-5 bg-slate-200 rounded-md w-32 animate-pulse"></div>
                </div>
              </div>
            </div>

            {/* Button Skeleton */}
            <div className="h-14 bg-slate-200 rounded-2xl w-full animate-pulse mt-auto"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
