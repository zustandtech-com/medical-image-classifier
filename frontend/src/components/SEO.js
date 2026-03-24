import React from 'react';
import { Helmet } from 'react-helmet';

const SEO = ({ title, description, keywords, image, url }) => {
  const siteTitle = "ZustandTech - AI Pneumonia Detection";
  const siteDescription = "Advanced AI-powered medical image analysis for pneumonia detection from chest X-rays";
  const siteUrl = "https://www.zustandtech.com";
  const siteImage = "https://www.zustandtech.com/images/og-image.jpg";

  return (
    <Helmet>
      <html lang="en" />
      <title>{title ? `${title} | ZustandTech` : siteTitle}</title>
      <meta name="description" content={description || siteDescription} />
      <meta name="keywords" content={keywords || "pneumonia detection, medical AI, chest x-ray analysis, healthcare AI"} />
      
      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url || siteUrl} />
      <meta property="og:title" content={title || siteTitle} />
      <meta property="og:description" content={description || siteDescription} />
      <meta property="og:image" content={image || siteImage} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url || siteUrl} />
      <meta name="twitter:title" content={title || siteTitle} />
      <meta name="twitter:description" content={description || siteDescription} />
      <meta name="twitter:image" content={image || siteImage} />
      
      {/* Canonical */}
      <link rel="canonical" href={url || siteUrl} />
    </Helmet>
  );
};

export default SEO;