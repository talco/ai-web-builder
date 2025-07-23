import React from "react";
import { HeroWithImageData } from "@schemas/HERO_WITH_IMAGE";
import { colorSchemas, applyColorVariant } from "@core/colorSchemas";

interface HeroWithImageProps {
  data: HeroWithImageData;
  variant?: string;
  colorOverrides?: Record<string, string>;
}

export default function HeroWithImage({ data, variant = "light", colorOverrides = {} }: HeroWithImageProps) {
  const { 
    headline, 
    subheadline, 
    ctaLabel, 
    ctaHref, 
    secondaryCtaLabel, 
    secondaryCtaHref, 
    image, 
    layout, 
    textOverlay,
    parallax 
  } = data;

  // Get color scheme (using professional as default)
  const colorScheme = applyColorVariant(colorSchemas.professional, variant as any);
  const colors = { ...colorScheme, ...colorOverrides };

  // Generate image styles based on effects
  const getImageStyles = () => {
    const styles: React.CSSProperties = {};
    if (image.effects) {
      if (image.effects.blur) styles.filter = `blur(${image.effects.blur}px)`;
      if (image.effects.brightness) styles.filter = `${styles.filter || ''} brightness(${image.effects.brightness})`;
      if (image.effects.contrast) styles.filter = `${styles.filter || ''} contrast(${image.effects.contrast})`;
      if (image.effects.grayscale) styles.filter = `${styles.filter || ''} grayscale(100%)`;
    }
    return styles;
  };

  // Generate overlay styles
  const getOverlayStyles = () => {
    if (!image.overlay) return {};
    
    const { type, opacity, color } = image.overlay;
    let background = '';
    
    switch (type) {
      case 'solid':
        background = color || colors.background;
        break;
      case 'gradient':
        background = `linear-gradient(135deg, ${color || colors.primary}${Math.round(opacity * 255).toString(16)}, transparent)`;
        break;
      case 'pattern':
        background = `repeating-linear-gradient(45deg, ${color || colors.accent}${Math.round(opacity * 255).toString(16)} 0px, transparent 2px, transparent 10px, ${color || colors.accent}${Math.round(opacity * 255).toString(16)} 12px)`;
        break;
    }
    
    return { background, opacity };
  };

  // Common button styles
  const buttonStyles = `
    inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent
  `;

  const primaryButtonStyles = `${buttonStyles} text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5`;
  const secondaryButtonStyles = `${buttonStyles} border-2 hover:shadow-md`;

  // Layout-specific rendering
  const renderContent = () => {
    const textContent = (
      <div className={`${textOverlay && layout === 'image-background' ? 'relative z-10' : ''} max-w-lg`}>
        <h1 
          className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"
          style={{ color: colors.text }}
        >
          {headline}
        </h1>
        
        {subheadline && (
          <p 
            className="text-xl md:text-2xl mb-8 leading-relaxed"
            style={{ color: colors.text, opacity: 0.8 }}
          >
            {subheadline}
          </p>
        )}
        
        {(ctaLabel || secondaryCtaLabel) && (
          <div className="flex flex-col sm:flex-row gap-4">
            {ctaLabel && (
              <a
                href={ctaHref || "#"}
                className={primaryButtonStyles}
                style={{ 
                  backgroundColor: colors.accent,
                  focusRingColor: colors.accent
                }}
              >
                {ctaLabel}
              </a>
            )}
            
            {secondaryCtaLabel && (
              <a
                href={secondaryCtaHref || "#"}
                className={secondaryButtonStyles}
                style={{ 
                  borderColor: colors.text,
                  color: colors.text
                }}
              >
                {secondaryCtaLabel}
              </a>
            )}
          </div>
        )}
      </div>
    );

    const imageContent = (
      <div className="relative flex-1">
        <img
          src={image.url}
          alt={image.alt}
          className={`w-full h-full object-cover ${image.position ? `object-${image.position}` : 'object-center'}`}
          style={getImageStyles()}
        />
        {image.overlay && (
          <div 
            className="absolute inset-0"
            style={getOverlayStyles()}
          />
        )}
      </div>
    );

    switch (layout) {
      case 'image-left':
        return (
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="flex-1 order-2 lg:order-1">
              {imageContent}
            </div>
            <div className="flex-1 order-1 lg:order-2">
              {textContent}
            </div>
          </div>
        );

      case 'image-right':
        return (
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="flex-1">
              {textContent}
            </div>
            <div className="flex-1">
              {imageContent}
            </div>
          </div>
        );

      case 'split-screen':
        return (
          <div className="grid lg:grid-cols-2 min-h-screen">
            <div className="flex items-center justify-center p-8 lg:p-16">
              {textContent}
            </div>
            <div className="relative">
              {imageContent}
            </div>
          </div>
        );

      case 'image-background':
      default:
        return (
          <div 
            className="relative min-h-screen flex items-center justify-center"
            style={{ backgroundColor: colors.background }}
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <img
                src={image.url}
                alt={image.alt}
                className={`w-full h-full object-cover ${image.position ? `object-${image.position}` : 'object-center'}`}
                style={getImageStyles()}
              />
              {image.overlay && (
                <div 
                  className="absolute inset-0"
                  style={getOverlayStyles()}
                />
              )}
            </div>
            
            {/* Content */}
            <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8">
              {textContent}
            </div>
          </div>
        );
    }
  };

  // Container styles based on layout
  const containerClasses = layout === 'image-background' || layout === 'split-screen' 
    ? ""
    : "container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24";

  const sectionStyles = layout === 'image-background' || layout === 'split-screen'
    ? {}
    : { backgroundColor: colors.background };

  return (
    <section className={containerClasses} style={sectionStyles}>
      {renderContent()}
    </section>
  );
} 