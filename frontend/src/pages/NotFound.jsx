import { Link } from 'react-router-dom'
import { Home, Search, MapPin, ArrowLeft } from 'lucide-react'

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          {/* 404 Image/Icon */}
          <div className="mx-auto flex items-center justify-center h-32 w-32 rounded-full bg-primary-100 mb-8">
            <span className="text-6xl font-bold text-primary-600">404</span>
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Page Not Found
          </h2>
          
          <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
            Sorry, we couldn't find the page you're looking for. It might have been moved, deleted, or doesn't exist.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Link
            to="/"
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
          >
            <Home className="w-5 h-5 mr-2" />
            Go Back Home
          </Link>
          
          <Link
            to="/search"
            className="w-full flex justify-center items-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
          >
            <Search className="w-5 h-5 mr-2" />
            Search Hotels
          </Link>
        </div>

        {/* Popular Destinations */}
        <div className="mt-12">
          <h3 className="text-lg font-medium text-gray-900 text-center mb-6">
            Popular Destinations
          </h3>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Link 
              to="/search?destination=New York, NY"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors group"
            >
              <MapPin className="w-4 h-4 mr-2 text-gray-400 group-hover:text-primary-600" />
              <span className="text-gray-700 group-hover:text-primary-700">New York</span>
            </Link>
            
            <Link 
              to="/search?destination=Los Angeles, CA"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors group"
            >
              <MapPin className="w-4 h-4 mr-2 text-gray-400 group-hover:text-primary-600" />
              <span className="text-gray-700 group-hover:text-primary-700">Los Angeles</span>
            </Link>
            
            <Link 
              to="/search?destination=London, England"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors group"
            >
              <MapPin className="w-4 h-4 mr-2 text-gray-400 group-hover:text-primary-600" />
              <span className="text-gray-700 group-hover:text-primary-700">London</span>
            </Link>
            
            <Link 
              to="/search?destination=Paris, France"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors group"
            >
              <MapPin className="w-4 h-4 mr-2 text-gray-400 group-hover:text-primary-600" />
              <span className="text-gray-700 group-hover:text-primary-700">Paris</span>
            </Link>
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Need help? Contact our support team at{' '}
            <a href="mailto:support@hotelres.com" className="text-primary-600 hover:text-primary-500">
              support@hotelres.com
            </a>
          </p>
        </div>

        {/* Go Back Button */}
        <div className="mt-6 text-center">
          <button 
            onClick={() => window.history.back()}
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Go back to previous page
          </button>
        </div>
      </div>
    </div>
  )
}

export default NotFound
