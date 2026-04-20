/**
 * LoadingSpinner — centered pulsing spinner with optional message.
 */
function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="relative">
        <div className="w-12 h-12 border-4 border-gray-700 rounded-full"></div>
        <div className="absolute top-0 left-0 w-12 h-12 border-4 border-transparent border-t-brand-500
                        rounded-full animate-spin"></div>
      </div>
      <p className="mt-4 text-gray-400 text-sm font-medium">{message}</p>
    </div>
  );
}

export default LoadingSpinner;
