export default function JobSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-xl border p-5 space-y-4 bg-white">

      {/* Shimmer Overlay */}
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-gray-200/60 to-transparent" />

      {/* Content */}
      <div className="relative space-y-4">
        <div className="h-4 w-24 bg-gray-200 rounded" />
        <div className="h-6 w-3/4 bg-gray-200 rounded" />
        <div className="h-4 w-1/2 bg-gray-200 rounded" />

        <div className="flex justify-between items-center mt-4">
          <div className="h-5 w-28 bg-gray-200 rounded" />
          <div className="h-9 w-20 bg-gray-200 rounded" />
        </div>
      </div>

      {/* Animation Style */}
      <style>
        {`
          @keyframes shimmer {
            100% {
              transform: translateX(100%);
            }
          }
          .animate-shimmer {
            animation: shimmer 1.5s infinite;
          }
        `}
      </style>
    </div>
  );
}