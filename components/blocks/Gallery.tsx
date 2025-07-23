"use client";
import React, { useState, useMemo, useCallback } from "react";
import { GalleryData } from "@schemas/GALLERY";
import { colorSchemas, applyColorVariant } from "@core/colorSchemas";

interface GalleryProps {
  data: GalleryData;
  variant?: string;
  colorOverrides?: Record<string, string>;
}

export default function Gallery({ data, variant = "light", colorOverrides = {} }: GalleryProps) {
  const { 
    title, 
    description, 
    images, 
    layout, 
    columns = 3, 
    showCaptions, 
    showNavigation, 
    autoplay, 
    spacing 
  } = data;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  // Get color scheme
  const colorScheme = applyColorVariant(colorSchemas.professional, variant as any);
  const colors = { ...colorScheme, ...colorOverrides };

  // Spacing classes
  const spacingClasses = {
    tight: "gap-1",
    normal: "gap-4", 
    loose: "gap-8"
  };

  // Memoized image styles function
  const getImageStyles = useCallback((image: any) => {
    const styles: React.CSSProperties = {};
    if (image.effects) {
      if (image.effects.blur) styles.filter = `blur(${image.effects.blur}px)`;
      if (image.effects.brightness) styles.filter = `${styles.filter || ''} brightness(${image.effects.brightness})`;
      if (image.effects.contrast) styles.filter = `${styles.filter || ''} contrast(${image.effects.contrast})`;
      if (image.effects.grayscale) styles.filter = `${styles.filter || ''} grayscale(100%)`;
    }
    return styles;
  }, []);

  // Memoized navigation functions for carousel
  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  // Memoized lightbox functions
  const openLightbox = useCallback((index: number) => {
    setSelectedImage(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const nextLightbox = useCallback(() => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage + 1) % images.length);
    }
  }, [selectedImage, images.length]);

  const prevLightbox = useCallback(() => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage - 1 + images.length) % images.length);
    }
  }, [selectedImage, images.length]);

  // Memoized image rendering function
  const renderImage = useCallback((image: any, index: number, isClickable = false) => (
    <div 
      key={index}
      className={`relative group ${isClickable ? 'cursor-pointer' : ''} overflow-hidden rounded-lg`}
      onClick={isClickable ? () => openLightbox(index) : undefined}
    >
      <img
        src={image.url}
        alt={image.alt}
        className={`w-full h-full object-cover transition-transform duration-300 ${
          isClickable ? 'group-hover:scale-105' : ''
        }`}
        style={getImageStyles(image)}
      />
      
      {/* Overlay on hover for clickable images */}
      {isClickable && (
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
          <div className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
            </svg>
          </div>
        </div>
      )}
      
      {/* Caption */}
      {showCaptions && image.alt && (
        <div 
          className="absolute bottom-0 left-0 right-0 p-4 text-white"
          style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.7))' }}
        >
          <p className="text-sm">{image.alt}</p>
        </div>
      )}
    </div>
  ), [showCaptions, openLightbox, getImageStyles]); // Dependencies for useCallback

  // Memoized gallery rendering to prevent infinite re-renders
  const galleryContent = useMemo(() => {
    switch (layout) {
      case 'grid':
        return (
          <div 
            className={`grid grid-cols-1 md:grid-cols-${Math.min(columns, 3)} lg:grid-cols-${columns} ${spacingClasses[spacing]}`}
          >
            {images.map((image, index) => (
              <div key={index} className="aspect-square">
                {renderImage(image, index, true)}
              </div>
            ))}
          </div>
        );

      case 'masonry':
        return (
          <div className={`columns-1 md:columns-2 lg:columns-${Math.min(columns, 4)} ${spacingClasses[spacing]}`}>
            {images.map((image, index) => (
              <div key={index} className="break-inside-avoid mb-4">
                {renderImage(image, index, true)}
              </div>
            ))}
          </div>
        );

      case 'carousel':
      case 'slider':
        return (
          <div className="relative">
            {/* Main image */}
            <div className="aspect-video overflow-hidden rounded-lg">
              {renderImage(images[currentIndex], currentIndex)}
            </div>
            
            {/* Navigation */}
            {showNavigation && images.length > 1 && (
              <>
                <button
                  onClick={prevSlide}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                
                <button
                  onClick={nextSlide}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}
            
            {/* Dots indicator */}
            {images.length > 1 && (
              <div className="flex justify-center mt-4 space-x-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-200 ${
                      index === currentIndex ? 'opacity-100' : 'opacity-50'
                    }`}
                    style={{ backgroundColor: colors.accent }}
                  />
                ))}
              </div>
            )}
            
            {/* Thumbnail strip for slider */}
            {layout === 'slider' && images.length > 1 && (
              <div className={`flex mt-4 overflow-x-auto ${spacingClasses[spacing]}`}>
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden transition-opacity duration-200 ${
                      index === currentIndex ? 'opacity-100 ring-2 ring-blue-500' : 'opacity-60'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={image.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      default:
        // Default to grid layout
        return (
          <div 
            className={`grid grid-cols-1 md:grid-cols-${Math.min(columns, 3)} lg:grid-cols-${columns} ${spacingClasses[spacing]}`}
          >
            {images.map((image, index) => (
              <div key={index} className="aspect-square">
                {renderImage(image, index, true)}
              </div>
            ))}
          </div>
        );
    }
  }, [layout, images, columns, spacing, currentIndex, colors.accent, renderImage, nextSlide, prevSlide, setCurrentIndex, spacingClasses]); // Dependencies for useMemo

  return (
    <>
      <section 
        className="container mx-auto px-4 sm:px-6 lg:px-8 py-16"
        style={{ backgroundColor: colors.background }}
      >
        {/* Header */}
        {(title || description) && (
          <div className="text-center mb-12">
            {title && (
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4"
                style={{ color: colors.text }}
              >
                {title}
              </h2>
            )}
            {description && (
              <p 
                className="text-lg max-w-2xl mx-auto"
                style={{ color: colors.text, opacity: 0.8 }}
              >
                {description}
              </p>
            )}
          </div>
        )}
        
        {/* Gallery */}
        {galleryContent}
      </section>

      {/* Lightbox Modal */}
      {selectedImage !== null && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          <div className="relative max-w-4xl max-h-full">
            {/* Close button */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-all duration-200 z-10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            {/* Image */}
            <img
              src={images[selectedImage].url}
              alt={images[selectedImage].alt}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            
            {/* Navigation */}
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); prevLightbox(); }}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white bg-black bg-opacity-50 p-3 rounded-full hover:bg-opacity-75 transition-all duration-200"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                
                <button
                  onClick={(e) => { e.stopPropagation(); nextLightbox(); }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white bg-black bg-opacity-50 p-3 rounded-full hover:bg-opacity-75 transition-all duration-200"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}
            
            {/* Caption */}
            {showCaptions && images[selectedImage].alt && (
              <div className="absolute bottom-4 left-4 right-4 text-center">
                <p className="text-white bg-black bg-opacity-50 px-4 py-2 rounded-lg">
                  {images[selectedImage].alt}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
} 