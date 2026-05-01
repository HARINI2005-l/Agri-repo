import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Leaf, ArrowLeft, Activity, TrendingUp, AlertCircle, BarChart2 } from 'lucide-react';
import api from '../api';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const result = location.state?.result;

  useEffect(() => {
    if (!result) {
      navigate('/dashboard');
      return;
    }
    
    // Fetch stats
    api.get('/stats').then(res => setStats(res.data)).catch(console.error);
  }, [result, navigate]);

  if (!result) return null;

  const { best_crop, alternative_crops, explanation, fertilizer_suggestion } = result;

  const getProfitBadge = (profit) => {
    switch (profit) {
      case 'High': return <span className="badge badge-high">High Profit</span>;
      case 'Medium': return <span className="badge badge-medium">Medium Profit</span>;
      default: return <span className="badge badge-low">Low Profit</span>;
    }
  };

  return (
    <div className="dashboard-layout animate-fade-in" style={{ maxWidth: '1000px' }}>
      <button 
        onClick={() => navigate('/dashboard')}
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '1rem' }}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      <div className="results-grid">
        {/* Main Result Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card crop-card" style={{ borderTop: '4px solid var(--primary)' }}>
            <h2 className="title-gradient" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Best Suitable Crop</h2>
            <div className="crop-icon">🌾</div>
            <h1 style={{ fontSize: '3.5rem', color: 'white', textTransform: 'capitalize', margin: '1rem 0' }}>{best_crop.crop}</h1>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
              {getProfitBadge(best_crop.profitability)}
              <span className="badge" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                {(best_crop.confidence * 100).toFixed(1)}% Confidence
              </span>
            </div>

            <div style={{ textAlign: 'left', background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '12px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#60a5fa' }}><Activity size={18} /> AI Analysis</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{explanation}</p>
            </div>
            
            <div style={{ textAlign: 'left', background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '12px', marginTop: '1rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981' }}><AlertCircle size={18} /> Soil Treatment</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{fertilizer_suggestion}</p>
            </div>
          </div>
        </div>

        {/* Sidebar Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Alternative Crops */}
          <div className="glass-card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><TrendingUp size={18} /> Alternative Options</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {alternative_crops.map((alt, idx) => (
                <div key={idx} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{alt.crop}</span>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{(alt.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="confidence-bar">
                    <div className="confidence-fill" style={{ width: `${alt.confidence * 100}%`, background: idx === 0 ? '#3b82f6' : '#8b5cf6' }}></div>
                  </div>
                  <div style={{ marginTop: '0.5rem' }}>{getProfitBadge(alt.profitability)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Model Stats */}
          {stats && (
            <div className="glass-card">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BarChart2 size={18} /> Model Intelligence</h3>
              <div style={{ marginTop: '1rem' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Model Accuracy</p>
                <h2 style={{ color: 'white', fontSize: '2rem' }}>{(stats.accuracy * 100).toFixed(2)}%</h2>
                <div className="confidence-bar">
                  <div className="confidence-fill" style={{ width: `${stats.accuracy * 100}%`, background: '#10b981' }}></div>
                </div>
                
                <div style={{ marginTop: '1.5rem' }}>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Feature Importance</p>
                  <img 
                    src={`http://localhost:8000/api/stats/feature_importance`} 
                    alt="Feature Importance Chart" 
                    style={{ width: '100%', borderRadius: '8px', border: '1px solid var(--glass-border)' }}
                  />
                </div>
              </div>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
};

export default Results;
