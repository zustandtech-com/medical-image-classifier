import React from 'react';
import './ResultDisplay.css';

const ResultDisplay = ({ prediction, onReset, uploadedImage }) => {
  const isPneumonia = prediction.diagnosis === 'Pneumonia Detected';
  const confidence = prediction.confidence.toFixed(2);
  const confidenceColor = isPneumonia ? '#ff6b6b' : '#51cf66';
  
  return (
    <div className="result-display">
      <div className="result-header">
        <h2>Analysis Results</h2>
        <button onClick={onReset} className="reset-button">
          Analyze Another Image
        </button>
      </div>
      
      <div className="result-grid">
        <div className="image-section">
          <h3>Original Image</h3>
          <img 
            src={uploadedImage} 
            alt="Uploaded X-ray" 
            className="result-image"
          />
        </div>
        
        {prediction.grad_cam_path && (
          <div className="image-section">
            <h3>AI Attention Map (Grad-CAM)</h3>
            <img 
              src={`http://localhost:5000/uploads/${prediction.grad_cam_path.split('/').pop()}`}
              alt="Grad-CAM Heatmap"
              className="result-image"
            />
            <p className="heatmap-note">
              🔥 Red regions indicate areas the AI focused on for diagnosis
            </p>
          </div>
        )}
      </div>
      
      <div className="diagnosis-section">
        <div className="diagnosis-card">
          <div className="diagnosis-badge" style={{ background: confidenceColor }}>
            {prediction.diagnosis}
          </div>
          
          <div className="confidence-meter">
            <div className="confidence-label">
              <span>Confidence Score</span>
              <span style={{ color: confidenceColor, fontWeight: 'bold' }}>
                {confidence}%
              </span>
            </div>
            <div className="meter-bar">
              <div 
                className="meter-fill" 
                style={{ 
                  width: `${confidence}%`,
                  background: confidenceColor
                }}
              />
            </div>
          </div>
          
          <div className="probability-details">
            <p>
              <strong>Probability Distribution:</strong>
            </p>
            <div className="probability-bars">
              <div className="prob-item">
                <span>Normal:</span>
                <div className="prob-bar-container">
                  <div 
                    className="prob-bar" 
                    style={{ 
                      width: `${(1 - prediction.probability) * 100}%`,
                      background: '#51cf66'
                    }}
                  />
                </div>
                <span>{((1 - prediction.probability) * 100).toFixed(1)}%</span>
              </div>
              <div className="prob-item">
                <span>Pneumonia:</span>
                <div className="prob-bar-container">
                  <div 
                    className="prob-bar" 
                    style={{ 
                      width: `${prediction.probability * 100}%`,
                      background: '#ff6b6b'
                    }}
                  />
                </div>
                <span>{(prediction.probability * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>
          
          <div className="recommendations">
            <h4>📋 Recommendations</h4>
            {isPneumonia ? (
              <ul>
                <li>⚠️ Please consult a healthcare professional immediately</li>
                <li>🏥 Seek proper medical evaluation and treatment</li>
                <li>💊 Follow prescribed medication and rest</li>
                <li>🌡️ Monitor symptoms and vital signs</li>
              </ul>
            ) : (
              <ul>
                <li>✅ No signs of pneumonia detected in this analysis</li>
                <li>👨‍⚕️ Continue with regular health check-ups</li>
                <li>💪 Maintain a healthy lifestyle</li>
                <li>⚠️ If symptoms persist, consult a doctor</li>
              </ul>
            )}
          </div>
          
          <div className="disclaimer-note">
            <p>
              <strong>⚠️ Important Note:</strong> This is an AI-powered demonstration tool. 
              Results should not be used as a definitive medical diagnosis. 
              Always consult qualified healthcare professionals for medical advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultDisplay;