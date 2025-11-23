import { Hotel } from 'lucide-react'

const LoadingSpinner = ({ size = 'large', message = 'Loading...', fullScreen = true }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  }

  const containerClasses = fullScreen 
    ? 'min-h-screen flex flex-col items-center justify-center bg-gray-50'
    : 'flex flex-col items-center justify-center p-8'

  return (
    <div className={containerClasses}>
      <div className="relative">
        {/* Main spinner */}
        <div className={`loading-spinner ${sizeClasses[size]} mb-4`}></div>
        
        {/* Hotel icon in center */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Hotel className={`${size === 'small' ? 'w-2 h-2' : size === 'medium' ? 'w-4 h-4' : 'w-6 h-6'} text-primary-600`} />
        </div>
      </div>
      
      <p className="text-gray-600 text-sm font-medium animate-pulse">
        {message}
      </p>
    </div>
  )
}

export default LoadingSpinner
