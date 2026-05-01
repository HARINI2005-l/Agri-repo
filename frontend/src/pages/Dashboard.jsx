import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings2, Thermometer, Droplets, CloudRain, FlaskConical, MapPin } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    N: '',
    P: '',
    K: '',
    temperature: '',
    humidity: '',
    ph: '',
    rainfall: '',
    region: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Convert to numbers
      const payload = {
        N: parseFloat(formData.N),
        P: parseFloat(formData.P),
        K: parseFloat(formData.K),
        temperature: parseFloat(formData.temperature),
        humidity: parseFloat(formData.humidity),
        ph: parseFloat(formData.ph),
        rainfall: parseFloat(formData.rainfall),
        region: formData.region
      };
      
      const res = await api.post('/predict', payload);
      navigate('/results', { state: { result: res.data } });
    } catch (err) {
      setError('Failed to get prediction. Please ensure all inputs are valid numbers.');
      setLoading(false);
    }
  };

  const fillSampleData = () => {
    setFormData({
      N: '80',
      P: '40',
      K: '40',
      temperature: '24',
      humidity: '82',
      ph: '6.4',
      rainfall: '236',
      region: 'South'
    });
  };

  return (
    <div className="dashboard-layout animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>AI Prediction Engine</h2>
          <p style={{ color: 'var(--text-muted)' }}>Enter soil and environmental parameters to get crop recommendations.</p>
        </div>
        <button 
          type="button" 
          onClick={fillSampleData}
          style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}
        >
          Load Sample Data
        </button>
      </div>

      <div className="glass-card">
        {error && <div style={{ color: 'var(--error)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            {/* Soil Parameters */}
            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#60a5fa' }}><FlaskConical size={20} /> Soil Nutrients</h3>
              <div className="input-group">
                <label>Nitrogen (N) Content</label>
                <input type="number" step="0.1" name="N" value={formData.N} onChange={handleChange} required placeholder="e.g. 80" />
              </div>
              <div className="input-group">
                <label>Phosphorus (P) Content</label>
                <input type="number" step="0.1" name="P" value={formData.P} onChange={handleChange} required placeholder="e.g. 40" />
              </div>
              <div className="input-group">
                <label>Potassium (K) Content</label>
                <input type="number" step="0.1" name="K" value={formData.K} onChange={handleChange} required placeholder="e.g. 40" />
              </div>
              <div className="input-group">
                <label>Soil pH Value</label>
                <input type="number" step="0.1" name="ph" value={formData.ph} onChange={handleChange} required placeholder="e.g. 6.5" />
              </div>
            </div>

            {/* Environmental Parameters */}
            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fbbf24' }}><Thermometer size={20} /> Environment</h3>
              <div className="input-group">
                <label>Temperature (°C)</label>
                <input type="number" step="0.1" name="temperature" value={formData.temperature} onChange={handleChange} required placeholder="e.g. 24" />
              </div>
              <div className="input-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Droplets size={14}/> Humidity (%)</label>
                <input type="number" step="0.1" name="humidity" value={formData.humidity} onChange={handleChange} required placeholder="e.g. 82" />
              </div>
              <div className="input-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CloudRain size={14}/> Rainfall (mm)</label>
                <input type="number" step="0.1" name="rainfall" value={formData.rainfall} onChange={handleChange} required placeholder="e.g. 200" />
              </div>
              <div className="input-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={14}/> Region (Optional)</label>
                <input type="text" name="region" value={formData.region} onChange={handleChange} placeholder="e.g. South India" />
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ fontSize: '1.25rem', padding: '1rem' }}>
              <Settings2 className={loading ? "spin" : ""} /> {loading ? 'Analyzing Data...' : 'Generate AI Prediction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Dashboard;
