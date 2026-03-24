import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { ThreeDots } from 'react-loader-spinner';
import './ImageUploader.css';

const ImageUploader = ({ onPrediction, onError, setLoading, loading, setUploadedImage }) => {
  
  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const response = await axios.post('http://localhost:5000/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      onPrediction(response.data);
    } catch (error) {
      console.error('Upload error:', error);
      onError(error.response?.data?.error || 'Failed to process image');
    }
  };
  
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        onError('Please upload an image file');
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        onError('File size must be less than 10MB');
        return;
      }
      
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setUploadedImage(previewUrl);
      
      // Upload and predict
      setLoading(true);
      uploadImage(file);
    }
  }, [onPrediction, onError, setLoading, setUploadedImage]);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp']
    },
    maxFiles: 1,
    disabled: loading
  });
  
  return (
    <div className="image-uploader">
      <div 
        {...getRootProps()} 
        className={`dropzone ${isDragActive ? 'active' : ''} ${loading ? 'disabled' : ''}`}
      >
        <input {...getInputProps()} />
        
        {loading ? (
          <div className="loading-container">
            <ThreeDots
              height="80"
              width="80"
              radius="9"
              color="#667eea"
              ariaLabel="three-dots-loading"
              visible={true}
            />
            <p>Analyzing image...</p>
          </div>
        ) : (
          <div className="upload-content">
            <div className="upload-icon">📤</div>
            {isDragActive ? (
              <p>Drop the X-ray image here...</p>
            ) : (
              <>
                <p>Drag & drop a chest X-ray image here, or click to select</p>
                <p className="upload-hint">Supports: JPG, PNG, GIF, BMP (Max 10MB)</p>
                <button className="upload-button">Choose Image</button>
              </>
            )}
          </div>
        )}
      </div>
      
      <div className="info-section">
        <h3>📋 Instructions</h3>
        <ul>
          <li>Upload a clear chest X-ray image (front view)</li>
          <li>The AI model will analyze the image for signs of pneumonia</li>
          <li>Results include diagnosis, confidence score, and heatmap visualization</li>
          <li>Results are for demonstration purposes only</li>
        </ul>
      </div>
    </div>
  );
};

export default ImageUploader;