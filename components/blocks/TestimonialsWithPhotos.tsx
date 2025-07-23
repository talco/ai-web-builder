"use client";
import React, { useState } from "react";
import { TestimonialsWithPhotosData } from "@schemas/TESTIMONIALS_WITH_PHOTOS";
import { colorSchemas, applyColorVariant } from "@core/colorSchemas";

interface TestimonialsWithPhotosProps {
  data: TestimonialsWithPhotosData;
  variant?: string;
  colorOverrides?: Record<string, string>;
}

export default function TestimonialsWithPhotos({ 
  data, 
  variant = "light", 
  colorOverrides = {} 
}: TestimonialsWithPhotosProps) {
  const { title, description, layout, testimonials } = data;
  const [currentIndex, setCurrentIndex] = useState(0);

  // Get color scheme
  const colorScheme = applyColorVariant(colorSchemas.professional, variant as any);
  const colors = { ...colorScheme, ...colorOverrides };

  // Navigation for carousel
  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  // Render star rating
  const renderStars = (rating?: number) => {
    if (!rating) return null;
    
    return (
      <div className="flex items-center gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className="w-5 h-5"
            fill={star <= rating ? colors.accent : "none"}
            stroke={star <= rating ? colors.accent : colors.text}
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" 
            />
          </svg>
        ))}
      </div>
    );
  };

  // Render individual testimonial
  const renderTestimonial = (testimonial: any, index: number, isFullWidth = false) => (
    <div 
      key={index}
      className={`relative ${isFullWidth ? 'max-w-4xl mx-auto' : ''}`}
    >
      <div 
        className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300"
        style={{ 
          backgroundColor: variant === 'dark' ? colors.accent : '#ffffff',
          borderColor: colors.border 
        }}
      >
        {/* Quote Icon */}
        <div className="mb-6">
          <svg 
            className="w-8 h-8 opacity-25" 
            fill="currentColor" 
            viewBox="0 0 24 24"
            style={{ color: colors.accent }}
          >
            <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
          </svg>
        </div>

        {/* Rating */}
        {renderStars(testimonial.rating)}

        {/* Quote */}
        <blockquote 
          className="text-lg md:text-xl leading-relaxed mb-6 italic"
          style={{ color: variant === 'dark' ? '#ffffff' : colors.text }}
        >
          "{testimonial.quote}"
        </blockquote>

        {/* Author Info */}
        <div className="flex items-center">
          {/* Photo */}
          {testimonial.image && (
            <div className="flex-shrink-0 mr-4">
              <img
                src={testimonial.image.url}
                alt={testimonial.image.alt}
                className="w-16 h-16 rounded-full object-cover border-2"
                style={{ borderColor: colors.accent }}
              />
            </div>
          )}
          
          {/* Author Details */}
          <div>
            <div 
              className="font-semibold text-lg"
              style={{ color: variant === 'dark' ? '#ffffff' : colors.text }}
            >
              {testimonial.author}
            </div>
            <div 
              className="text-sm"
              style={{ color: variant === 'dark' ? '#ffffff' : colors.text, opacity: 0.7 }}
            >
              {testimonial.role}
              {testimonial.company && (
                <>
                  <span className="mx-1">•</span>
                  <span>{testimonial.company}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Layout-specific rendering
  const renderTestimonials = () => {
    switch (layout) {
      case 'grid':
        return (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => 
              renderTestimonial(testimonial, index)
            )}
          </div>
        );

      case 'single':
        return (
          <div className="text-center">
            {renderTestimonial(testimonials[currentIndex], currentIndex, true)}
            
            {/* Navigation dots */}
            {testimonials.length > 1 && (
              <div className="flex justify-center mt-8 space-x-2">
                {testimonials.map((_, index) => (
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
          </div>
        );

      case 'carousel':
      default:
        return (
          <div className="relative">
            {/* Main testimonial */}
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="w-full flex-shrink-0">
                    {renderTestimonial(testimonial, index, true)}
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation */}
            {testimonials.length > 1 && (
              <>
                {/* Arrow buttons */}
                <button
                  onClick={prevTestimonial}
                  className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200"
                  style={{ backgroundColor: colors.background, color: colors.text }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                
                <button
                  onClick={nextTestimonial}
                  className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200"
                  style={{ backgroundColor: colors.background, color: colors.text }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Dots indicator */}
                <div className="flex justify-center mt-8 space-x-2">
                  {testimonials.map((_, index) => (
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
              </>
            )}
          </div>
        );
    }
  };

  return (
    <section 
      className="py-16 lg:py-24"
      style={{ backgroundColor: colors.background }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 
            className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
            style={{ color: colors.text }}
          >
            {title}
          </h2>
          {description && (
            <p 
              className="text-lg md:text-xl max-w-3xl mx-auto"
              style={{ color: colors.text, opacity: 0.8 }}
            >
              {description}
            </p>
          )}
        </div>

        {/* Testimonials */}
        {renderTestimonials()}
      </div>
    </section>
  );
} 