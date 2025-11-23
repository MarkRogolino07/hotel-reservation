import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function HomePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/hotels?search=${encodeURIComponent(searchTerm)}`)
  }

  return (
    <div>
      {/* Hero Section */}
      <div className="card" style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        color: 'white',
        textAlign: 'center',
        padding: '60px 40px'
      }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '20px' }}>
          Find Your Perfect Stay
        </h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '30px' }}>
          Discover amazing hotels and book your next adventure
        </p>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} style={{ maxWidth: '500px', margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Search hotels by name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ 
                flex: 1, 
                padding: '12px', 
                fontSize: '16px',
                border: 'none',
                borderRadius: '5px'
              }}
            />
            <button 
              type="submit" 
              className="btn btn-primary"
              style={{ padding: '12px 24px' }}
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Features */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '40px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>🏨 Browse Hotels</h3>
          <p>Discover amazing hotels with great amenities and locations</p>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/hotels')}
          >
            View All Hotels
          </button>
        </div>

        <div className="card" style={{ textAlign: 'center' }}>
          <h3>📝 Easy Booking</h3>
          <p>Simple and quick booking process for your convenience</p>
          <button 
            className="btn btn-secondary"
            onClick={() => navigate('/hotels')}
          >
            Book Now
          </button>
        </div>

        <div className="card" style={{ textAlign: 'center' }}>
          <h3>🏢 Add Your Hotel</h3>
          <p>Hotel owners can easily list their properties</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/add-hotel')}
          >
            List Property
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="card" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h2>Why Choose Us?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '30px', marginTop: '30px' }}>
          <div>
            <h3 style={{ color: '#007bff', fontSize: '2rem', margin: '0' }}>Simple</h3>
            <p>Easy to use platform</p>
          </div>
          <div>
            <h3 style={{ color: '#007bff', fontSize: '2rem', margin: '0' }}>Fast</h3>
            <p>Quick booking process</p>
          </div>
          <div>
            <h3 style={{ color: '#007bff', fontSize: '2rem', margin: '0' }}>Reliable</h3>
            <p>Trusted by travelers</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage
