"use client"
import { useState, useEffect, useRef } from "react";

export default function Hero() {
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef(null);

  // Ensure video plays on mount (fixes client-side navigation issue)
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      // Just play - don't reload
      video.play().catch((err) => {
        console.log('Video autoplay prevented:', err);
      });
    }
  }, []);

  const handleVideoError = () => {
    console.log('Video failed to load');
    setVideoError(true);
  };

  const handleVideoLoad = () => {
    console.log('Video loaded successfully - 13.4MB binary.mov');
    setVideoError(false)
  };

  return (
    <>
      {/* Hero Section */}
      <section id="top" className="parallax-hero relative overflow-hidden">
        {/* Video Background */}
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0"
          onError={handleVideoError}
          onLoadedData={handleVideoLoad}
          preload="auto"
        >
          <source src="/binary.mov" type="video/quicktime" />
          <source src="/binary.mov" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        
        {/* Video overlay for better text readability */}
        <div className="absolute inset-0 bg-black/50 z-10"></div>
        
        {/* Hero Content */}
        <div className="parallax-content relative z-20">
          {/* Logo */}
          <div className="logo-container flex justify-center">
            <img 
              src="/dankey-kb.svg" 
              alt="KritzBitz Logo" 
              className="hero-logo w-auto h-auto drop-shadow-2xl object-contain"
            />
          </div>
        </div>
      </section>
    </>
  );
} 
