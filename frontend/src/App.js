import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      validateAndSetImage(file);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      validateAndSetImage(file);
    }
  };

  const validateAndSetImage = (file) => {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp'];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a valid image file (JPG, PNG, GIF, BMP)");
      setTimeout(() => setError(null), 3000);
      return;
    }
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB");
      setTimeout(() => setError(null), 3000);
      return;
    }
    
    setImage(file);
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleUpload = async () => {
    if (!image) {
      setError("Please select an image first");
      setTimeout(() => setError(null), 3000);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const formData = new FormData();
      formData.append("image", image);

      const res = await axios.post(
        "http://localhost:5000/predict",
        formData,
        {
          timeout: 30000,
          headers: {
            'Content-Type': 'multipart/form-data',
          }
        }
      );

      setResult(res.data);
    } catch (err) {
      console.error("Upload error:", err);
      if (err.code === 'ECONNABORTED') {
        setError("Request timeout. Please try again.");
      } else if (err.response) {
        setError(err.response.data.error || "Error processing image");
      } else {
        setError("Error connecting to backend. Make sure the server is running.");
      }
      setTimeout(() => setError(null), 5000);
    } finally {
      setLoading(false);
    }
  };

  const resetApp = () => {
    setImage(null);
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="app">
      <div className="card floating">
        {/* ZustandTech Header */}
        <div className="company-header">
          <a href="https://www.zustandtech.com" target="_blank" rel="noopener noreferrer" className="company-link">
            <span className="company-icon">⚡</span>
            <span className="company-name">ZustandTech</span>
          </a>
          <span className="company-tagline">AI Solutions</span>
        </div>

        <h1>🩺 Pneumonia Detector</h1>

        {/* Developed by ZustandTech */}
        <div className="developer-credit">
          <p className="credit-text">
            Developed by <strong>ZustandTech</strong> | AI-Powered Medical Diagnosis
          </p>
        </div>

        {/* 🧠 What this app does */}
        <p className="description">
          This AI-powered tool analyzes chest X-ray images to detect signs of pneumonia.
          It uses deep learning (CNN + Grad-CAM) to identify infected regions in the lungs.
        </p>

        {/* ❓ Why we use this */}
        <div className="info-box">
          <h3>✨ Why use this?</h3>
          <ul>
            <li>⚡ Quick preliminary diagnosis</li>
            <li>🧠 AI-assisted medical analysis</li>
            <li>🔍 Visual explanation using heatmaps</li>
            <li>📊 95%+ accuracy on test data</li>
            <li>🏆 Powered by ZustandTech AI Engine</li>
          </ul>
        </div>

        {/* 📋 How to use */}
        <div className="info-box">
          <h3>📋 How to use</h3>
          <ol>
            <li>Upload a chest X-ray image (JPG/PNG)</li>
            <li>Click "Predict" or press Enter</li>
            <li>View the diagnosis and AI heatmap</li>
            <li>Analyze the highlighted regions</li>
          </ol>
        </div>

        {/* 📁 Upload Area with Drag & Drop */}
        <div
          className={`upload-box ${dragActive ? 'drag-active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input 
            type="file" 
            onChange={handleChange}
            accept="image/jpeg,image/jpg,image/png,image/gif,image/bmp"
            id="file-input"
          />
          <label htmlFor="file-input" className="upload-label">
            <span className="upload-icon">📁</span>
            <span>{dragActive ? "Drop your X-ray image here" : "Choose X-ray Image"}</span>
            <span className="upload-hint">or drag & drop</span>
          </label>
        </div>

        {/* 🖼 Preview with animation */}
        {preview && (
          <div className="preview-container">
            <img src={preview} alt="Preview X-ray" className="preview" />
            <button className="remove-image" onClick={resetApp} title="Remove image">
              ✕
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {/* 🔘 Button with loading state */}
        <button 
          onClick={handleUpload} 
          disabled={loading || !image}
          className={loading ? 'loading-button' : ''}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Analyzing...
            </>
          ) : (
            "Predict"
          )}
        </button>

        {/* Progress bar for loading */}
        {loading && (
          <div className="progress-bar-container">
            <div className="progress-bar"></div>
            <p className="progress-text">AI analyzing image...</p>
          </div>
        )}

        {/* 📊 Result with animations */}
        {result && (
          <div className="result">
            <div className={`result-badge ${result.diagnosis === "Pneumonia Detected" ? 'pneumonia' : 'normal'}`}>
              {result.diagnosis}
            </div>
            
            <div className="confidence-section">
              <div className="confidence-label">
                <span>Confidence Score</span>
                <span className="confidence-value">{result.confidence.toFixed(1)}%</span>
              </div>
              <div className="confidence-bar">
                <div 
                  className="confidence-fill" 
                  style={{ width: `${result.confidence}%` }}
                ></div>
              </div>
            </div>

            <div className="probability-section">
              <p><strong>Probability Distribution:</strong></p>
              <div className="probability-bars">
                <div className="prob-item">
                  <span>Normal:</span>
                  <div className="prob-bar-container">
                    <div 
                      className="prob-bar normal" 
                      style={{ width: `${(1 - result.probability) * 100}%` }}
                    ></div>
                  </div>
                  <span>{((1 - result.probability) * 100).toFixed(1)}%</span>
                </div>
                <div className="prob-item">
                  <span>Pneumonia:</span>
                  <div className="prob-bar-container">
                    <div 
                      className="prob-bar pneumonia" 
                      style={{ width: `${result.probability * 100}%` }}
                    ></div>
                  </div>
                  <span>{(result.probability * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>

            {/* 🧠 Explanation */}
            <p className="explanation">
              🔥 The highlighted regions in the heatmap below show where the AI focused
              while making its prediction. Warmer colors (red/yellow) indicate areas
              that influenced the decision most.
            </p>

            {/* Grad-CAM Heatmap */}
            {result.grad_cam_path && (
              <div className="heatmap-section">
                <h3>🎯 AI Attention Map (Grad-CAM)</h3>
                <img
                  src={`http://localhost:5000/${result.grad_cam_path}`}
                  alt="Grad-CAM Heatmap"
                  className="heatmap-image"
                />
                <p className="heatmap-note">
                  Red regions = High influence on diagnosis
                </p>
              </div>
            )}

            {/* Recommendations */}
            <div className="recommendations">
              <h4>📋 Recommendations</h4>
              {result.diagnosis === "Pneumonia Detected" ? (
                <ul>
                  <li>⚠️ Please consult a healthcare professional immediately</li>
                  <li>🏥 Seek proper medical evaluation and treatment</li>
                  <li>💊 Follow prescribed medication and rest</li>
                  <li>🌡️ Monitor symptoms and vital signs</li>
                  <li>🔄 Follow up with your doctor for repeat X-ray</li>
                </ul>
              ) : (
                <ul>
                  <li>✅ No signs of pneumonia detected in this analysis</li>
                  <li>👨‍⚕️ Continue with regular health check-ups</li>
                  <li>💪 Maintain a healthy lifestyle</li>
                  <li>⚠️ If symptoms persist, consult a doctor</li>
                  <li>🔄 Regular screening recommended for high-risk individuals</li>
                </ul>
              )}
            </div>

            {/* Reset Button */}
            <button onClick={resetApp} className="reset-button">
              Analyze Another Image
            </button>
          </div>
        )}

        {/* Footer with ZustandTech Link */}
        <div className="footer-disclaimer">
          <p>⚠️ <strong>Medical Disclaimer:</strong> This is a demonstration tool only. Not for clinical diagnosis.</p>
          <div className="footer-company">
            <span>Powered by </span>
            <a href="https://www.zustandtech.com" target="_blank" rel="noopener noreferrer" className="footer-link">
              <strong>ZustandTech</strong>
            </a>
            <span> | AI Medical Imaging Solutions</span>
          </div>
          <div className="footer-copyright">
            © 2024 ZustandTech - Innovating Healthcare with AI
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;