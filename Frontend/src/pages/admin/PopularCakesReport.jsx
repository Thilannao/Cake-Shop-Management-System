import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import './PopularCakesReport.css';

const PopularCakesReport = () => {
  const [popularCakes, setPopularCakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPopularCakes();
  }, []);

  const fetchPopularCakes = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get('http://localhost:5000/api/cakes/popular?limit=8');
      
      if (response.data.success) {
        setPopularCakes(response.data.data);
        console.log('Popular cakes loaded:', response.data.data.length);
      } else {
        setError('Failed to load popular cakes');
      }
    } catch (err) {
      console.error('Error fetching popular cakes:', err);
      setError('Failed to load popular cakes');
    } finally {
      setLoading(false);
    }
  };

  const generatePopularCakesPdf = () => {
    try {
      if (!popularCakes || popularCakes.length === 0) {
        toast.info('No popular cakes to export');
        return;
      }

      const top5 = [...popularCakes]
        .sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0))
        .slice(0, 5);

      const doc = new jsPDF();
      const left = 14;
      const right = 196;
      let y = 18;

      // Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('Most Loved Cakes - Top 5 Report', left, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`Generated: ${new Date().toLocaleString()}`, left, y);
      y += 8;
      doc.setDrawColor(180);
      doc.line(left, y, right, y);
      y += 8;

      // Table header
      doc.setFont('helvetica', 'bold');
      doc.text('Cake', left, y);
      doc.text('Category', left + 70, y);
      doc.text('Rating', left + 110, y);
      doc.text('Orders', left + 135, y);
      doc.text('Price (Rs.)', left + 160, y);
      y += 4;
      doc.setDrawColor(220);
      doc.line(left, y, right, y);
      y += 6;

      doc.setFont('helvetica', 'normal');
      top5.forEach((cake) => {
        const name = cake.productName || 'Cake';
        const category = cake.category || '-';
        const rating = (cake.averageRating ? cake.averageRating.toFixed(1) : 'N/A') +
          (cake.commentsCount ? ` (${cake.commentsCount})` : '');
        const orders = String(cake.ordersCount || 0);
        const price = (cake.price || 0).toLocaleString();

        doc.text(name, left, y);
        doc.text(category, left + 70, y);
        doc.text(rating, left + 110, y);
        doc.text(orders, left + 135, y);
        doc.text(price, left + 160, y);
        y += 8;
      });

      // Footer note
      y += 2;
      doc.setDrawColor(220);
      doc.line(left, y, right, y);
      y += 8;
      doc.setFontSize(10);
      doc.text('Includes top 5 cakes by popularity score.', left, y);

      doc.save('most-loved-cakes-top5.pdf');
      toast.success('PDF report downloaded successfully!');
    } catch (err) {
      console.error('Failed to generate PDF', err);
      toast.error('Failed to generate PDF');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="star filled">★</span>);
    }

    if (hasHalfStar) {
      stars.push(<span key="half" className="star half">★</span>);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star empty">☆</span>);
    }

    return stars;
  };

  if (loading) {
    return (
      <div className="popular-cakes-report">
        <div className="report-header">
          <h1>Popular Cakes Report</h1>
          <p>Analyze the most popular cakes on your platform</p>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading popular cakes data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="popular-cakes-report">
        <div className="report-header">
          <h1>Popular Cakes Report</h1>
          <p>Analyze the most popular cakes on your platform</p>
        </div>
        <div className="error-container">
          <p>{error}</p>
          <button onClick={fetchPopularCakes} className="retry-btn">Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="popular-cakes-report">
      <div className="report-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Popular Cakes Report</h1>
            <p>Analyze the most popular cakes on your platform</p>
          </div>
          <button
            className="download-pdf-btn"
            onClick={generatePopularCakesPdf}
            title="Download Top 5 PDF Report"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14,2 14,8 20,8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10,9 9,9 8,9"></polyline>
            </svg>
            Download PDF Report
          </button>
        </div>
      </div>

      <div className="report-content">
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-number">{popularCakes.length}</div>
            <div className="stat-label">Total Popular Cakes</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {popularCakes.reduce((sum, cake) => sum + (cake.ordersCount || 0), 0)}
            </div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {popularCakes.reduce((sum, cake) => sum + (cake.commentsCount || 0), 0)}
            </div>
            <div className="stat-label">Total Reviews</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {popularCakes.length > 0 
                ? (popularCakes.reduce((sum, cake) => sum + (cake.averageRating || 0), 0) / popularCakes.length).toFixed(1)
                : '0.0'
              }
            </div>
            <div className="stat-label">Average Rating</div>
          </div>
        </div>

        <div className="cakes-list">
          <h2>Top Popular Cakes</h2>
          <div className="cakes-grid">
            {popularCakes
              .sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0))
              .map((cake, index) => (
                <div key={cake._id} className="cake-card">
                  <div className="cake-rank">#{index + 1}</div>
                  <div className="cake-image-container">
                    <img
                      src={cake.image ? `http://localhost:5000/uploads/${cake.image}` : '/placeholder-cake.jpg'}
                      alt={cake.productName}
                      className="cake-image"
                    />
                    <div className="popularity-badge">
                      <span className="popularity-score">{cake.popularityScore?.toFixed(1) || '0.0'}</span>
                      <span className="popularity-label">Score</span>
                    </div>
                  </div>
                  
                  <div className="cake-info">
                    <h3 className="cake-name">{cake.productName}</h3>
                    <div className="cake-category">{cake.category}</div>
                    
                    <div className="cake-rating">
                      <div className="stars">
                        {renderStars(cake.averageRating || 0)}
                      </div>
                      <span className="rating-text">
                        {cake.averageRating ? cake.averageRating.toFixed(1) : 'No rating'} 
                        ({cake.commentsCount || 0} reviews)
                      </span>
                    </div>

                    <div className="cake-stats">
                      <div className="stat">
                        <span className="stat-number">{cake.ordersCount || 0}</span>
                        <span className="stat-label">Orders</span>
                      </div>
                      <div className="stat">
                        <span className="stat-number">{cake.commentsCount || 0}</span>
                        <span className="stat-label">Reviews</span>
                      </div>
                    </div>

                    <div className="cake-price">
                      <span className="price">Rs. {cake.price?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopularCakesReport;

