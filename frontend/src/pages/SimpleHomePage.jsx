import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function SimpleHomePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      navigate(`/search?search=${encodeURIComponent(searchTerm)}`)
    }
  }

  return (
    <div style={{ padding: '40px 20px', textAlign: 'center' }}>
      {/* Hero Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        color: 'white',
        padding: '60px 40px',
        borderRadius: '10px',
        marginBottom: '40px'
      }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '20px', margin: 0 }}>
          Find Your Perfect Hotel
        </h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '30px' }}>
          Search and book amazing hotels worldwide
        </p>
        
        {/* Search Form */}
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
            <button 
              onClick={() => navigate('/booking-search')}
              style={{
                padding: '15px 30px',
                backgroundColor: '#4F46E5',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(79, 70, 229, 0.3)'
              }}
            >
              🗓️ Book with Dates
            </button>
            
            <button 
              onClick={() => navigate('/search')}
              style={{
                padding: '15px 30px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: '2px solid rgba(255,255,255,0.3)',
                borderRadius: '8px',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              🔍 Just Browse
            </button>
          </div>
          
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Or search by hotel name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ 
                flex: 1, 
                padding: '12px', 
                fontSize: '16px',
                border: 'none',
                borderRadius: '5px',
                backgroundColor: 'white',
                color: '#1F2937',
                opacity: 0.95
              }}
            />
            <button 
              type="submit" 
              style={{
                padding: '12px 20px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: '2px solid rgba(255,255,255,0.3)',
                borderRadius: '5px',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Features */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '30px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#4F46E5', marginBottom: '15px' }}>🏨 Browse Hotels</h3>
          <p style={{ marginBottom: '20px', color: '#666' }}>
            Discover amazing hotels with great amenities and locations
          </p>
          <button 
            onClick={() => navigate('/search')}
            style={{
              padding: '10px 20px',
              backgroundColor: '#4F46E5',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            View All Hotels
          </button>
        </div>

        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#10B981', marginBottom: '15px' }}>📱 Easy Booking</h3>
          <p style={{ marginBottom: '20px', color: '#666' }}>
            Simple and quick booking process for your convenience
          </p>
          <button 
            onClick={() => navigate('/search')}
            style={{
              padding: '10px 20px',
              backgroundColor: '#10B981',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Book Now
          </button>
        </div>

        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#F59E0B', marginBottom: '15px' }}>⭐ Great Service</h3>
          <p style={{ marginBottom: '20px', color: '#666' }}>
            Trusted by thousands of travelers worldwide
          </p>
          <button 
            style={{
              padding: '10px 20px',
              backgroundColor: '#F59E0B',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Learn More
          </button>
        </div>
      </div>

      {/* Test API Connection */}
      <div style={{ marginTop: '50px' }}>
        <button 
          onClick={async () => {
            try {
              const response = await fetch('/api/hotels')
              const data = await response.json()
              console.log('API Test:', data)
              alert(`API connected! Found ${data.data?.length || 0} hotels`)
            } catch (error) {
              console.error('API Error:', error)
              alert('API connection failed: ' + error.message)
            }
          }}
          style={{
            padding: '10px 20px',
            backgroundColor: '#6B7280',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Test API Connection
        </button>
      </div>
    </div>
  )
}

export default SimpleHomePage
