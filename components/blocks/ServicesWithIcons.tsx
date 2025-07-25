"use client";
import React, { useState } from "react";
import { ServicesWithIconsData } from "@schemas/SERVICES_WITH_ICONS";
import { colorSchemas, applyColorVariant } from "@core/colorSchemas";

interface ServicesWithIconsProps {
  data: ServicesWithIconsData;
  variant?: string;
  colorOverrides?: Record<string, string>;
}

export default function ServicesWithIcons({ 
  data, 
  variant = "light", 
  colorOverrides = {} 
}: ServicesWithIconsProps) {
  const { title, description, layout, services } = data;
  const [currentIndex, setCurrentIndex] = useState(0);

  // Get color scheme
  const colorScheme = applyColorVariant(colorSchemas.professional, variant as any);
  const colors = { ...colorScheme, ...colorOverrides };

  // Navigation for carousel
  const nextService = () => {
    setCurrentIndex((prev) => (prev + 1) % services.length);
  };

  const prevService = () => {
    setCurrentIndex((prev) => (prev - 1 + services.length) % services.length);
  };

  // Render icon based on type
  const renderIcon = (icon: any) => {
    switch (icon.type) {
      case 'emoji':
        return (
          <div className="text-4xl" role="img" aria-label={icon.alt}>
            {icon.src}
          </div>
        );
      
      case 'svg':
        return (
          <div 
            className="w-12 h-12"
            dangerouslySetInnerHTML={{ __html: icon.src }}
          />
        );
      
      case 'image':
        return (
          <img
            src={icon.src}
            alt={icon.alt}
            className="w-12 h-12 object-contain"
          />
        );
      
      case 'icon-font':
      default:
        return (
          <div className="w-12 h-12 flex items-center justify-center">
            <i 
              className={`${icon.src} text-4xl`}
              aria-label={icon.alt}
              style={{ color: colors.accent }}
            />
          </div>
        );
    }
  };

  // Render individual service
  const renderService = (service: any, index: number, isFullWidth = false) => (
    <div 
      key={index}
      className={`group ${isFullWidth ? 'max-w-lg mx-auto' : ''}`}
    >
      <div 
        className="h-full bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
        style={{ backgroundColor: variant === 'dark' ? colors.accent : '#ffffff' }}
      >
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div 
            className="w-20 h-20 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
            style={{ 
              backgroundColor: colors.accent + '15',
              color: colors.accent
            }}
          >
            {renderIcon(service.icon)}
          </div>
        </div>

        {/* Content */}
        <div className="text-center">
          <h3 
            className="text-xl font-bold mb-4"
            style={{ color: variant === 'dark' ? '#ffffff' : colors.text }}
          >
            {service.title}
          </h3>
          
          <p 
            className="text-sm leading-relaxed mb-6"
            style={{ color: variant === 'dark' ? '#ffffff' : colors.text, opacity: 0.8 }}
          >
            {service.description}
          </p>

          {/* Features */}
          {service.features && service.features.length > 0 && (
            <div className="mb-6">
              <ul className="text-sm space-y-2">
                {service.features.map((feature: string, featureIndex: number) => (
                  <li 
                    key={featureIndex}
                    className="flex items-center justify-center"
                    style={{ color: variant === 'dark' ? '#ffffff' : colors.text, opacity: 0.7 }}
                  >
                    <svg 
                      className="w-4 h-4 mr-2 flex-shrink-0" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                      style={{ color: colors.accent }}
                    >
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Link */}
          {service.link && (
            <a
              href={service.link}
              className="inline-flex items-center text-sm font-medium transition-all duration-200 hover:underline"
              style={{ color: colors.accent }}
            >
              Learn More
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  );

  // Layout-specific rendering
  const renderServices = () => {
    switch (layout) {
      case 'grid':
        return (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => renderService(service, index))}
          </div>
        );

      case 'list':
        return (
          <div className="space-y-8">
            {services.map((service, index) => (
              <div 
                key={index}
                className="flex flex-col md:flex-row items-center gap-8 p-8 rounded-xl"
                style={{ backgroundColor: variant === 'dark' ? colors.accent : '#ffffff' }}
              >
                {/* Icon */}
                <div className="flex-shrink-0">
                  <div 
                    className="w-24 h-24 rounded-xl flex items-center justify-center"
                    style={{ 
                      backgroundColor: colors.accent + '15',
                      color: colors.accent
                    }}
                  >
                    {renderIcon(service.icon)}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 text-center md:text-left">
                  <h3 
                    className="text-2xl font-bold mb-3"
                    style={{ color: variant === 'dark' ? '#ffffff' : colors.text }}
                  >
                    {service.title}
                  </h3>
                  
                  <p 
                    className="leading-relaxed mb-4"
                    style={{ color: variant === 'dark' ? '#ffffff' : colors.text, opacity: 0.8 }}
                  >
                    {service.description}
                  </p>

                  {/* Features in List View */}
                  {service.features && service.features.length > 0 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                        {service.features.map((feature: string, featureIndex: number) => (
                          <span
                            key={featureIndex}
                            className="text-sm px-3 py-1 rounded-full"
                            style={{ 
                              backgroundColor: colors.accent + '20',
                              color: colors.accent
                            }}
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Link in List View */}
                  {service.link && (
                    <a
                      href={service.link}
                      className="inline-flex items-center font-medium transition-all duration-200 hover:underline"
                      style={{ color: colors.accent }}
                    >
                      Learn More
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        );

      case 'carousel':
      default:
        return (
          <div className="relative">
            {/* Main content */}
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {services.map((service, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    {renderService(service, index, true)}
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation */}
            {services.length > 1 && (
              <>
                <button
                  onClick={prevService}
                  className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200"
                  style={{ backgroundColor: colors.background, color: colors.text }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                
                <button
                  onClick={nextService}
                  className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200"
                  style={{ backgroundColor: colors.background, color: colors.text }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Dots */}
                <div className="flex justify-center mt-8 space-x-2">
                  {services.map((_, index) => (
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

        {/* Services */}
        {renderServices()}
      </div>
    </section>
  );
} 