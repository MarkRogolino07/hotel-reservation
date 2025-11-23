import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, token } = useSelector((state) => state.auth)
  const location = useLocation()

  // Check if user is authenticated
  if (!user || !token) {
    // Redirect to login page with return url
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Check if user has required role
  if (requiredRole && user.userType !== requiredRole) {
    // Redirect to appropriate dashboard based on user type
    const redirectPath = user.userType === 'hotel_owner' ? '/owner' : '/'
    return <Navigate to={redirectPath} replace />
  }

  return children
}

export default ProtectedRoute
