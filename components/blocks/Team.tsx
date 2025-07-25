"use client";
import React, { useState } from "react";
import { TeamData } from "@schemas/TEAM";
import { colorSchemas, applyColorVariant } from "@core/colorSchemas";

interface TeamProps {
  data: TeamData;
  variant?: string;
  colorOverrides?: Record<string, string>;
}

export default function Team({ data, variant = "light", colorOverrides = {} }: TeamProps) {
  const { title, description, layout, members } = data;
  const [currentIndex, setCurrentIndex] = useState(0);

  // Get color scheme
  const colorScheme = applyColorVariant(colorSchemas.professional, variant as any);
  const colors = { ...colorScheme, ...colorOverrides };

  // Navigation for carousel
  const nextMember = () => {
    setCurrentIndex((prev) => (prev + 1) % members.length);
  };

  const prevMember = () => {
    setCurrentIndex((prev) => (prev - 1 + members.length) % members.length);
  };

  // Social media icons
  const socialIcons = {
    linkedin: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
      </svg>
    ),
    twitter: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
      </svg>
    ),
    email: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 010 19.366V5.457c0-.904.732-1.636 1.636-1.636h.72L12 13.094l9.644-9.273h.72C23.268 3.821 24 4.553 24 5.457z"/>
      </svg>
    ),
    website: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
      </svg>
    )
  };

  // Render individual team member
  const renderMember = (member: any, index: number, isFullWidth = false) => (
    <div 
      key={index}
      className={`group ${isFullWidth ? 'max-w-md mx-auto' : ''}`}
    >
      <div 
        className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
        style={{ backgroundColor: variant === 'dark' ? colors.accent : '#ffffff' }}
      >
        {/* Photo */}
        {member.image && (
          <div className="relative overflow-hidden">
            <img
              src={member.image.url}
              alt={member.image.alt}
              className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        )}

        {/* Content */}
        <div className="p-6">
          {/* Name and Role */}
          <div className="text-center mb-4">
            <h3 
              className="text-xl font-bold mb-1"
              style={{ color: variant === 'dark' ? '#ffffff' : colors.text }}
            >
              {member.name}
            </h3>
            <p 
              className="text-sm font-medium"
              style={{ color: colors.accent }}
            >
              {member.role}
            </p>
          </div>

          {/* Bio */}
          {member.bio && (
            <p 
              className="text-sm leading-relaxed mb-4 text-center"
              style={{ color: variant === 'dark' ? '#ffffff' : colors.text, opacity: 0.8 }}
            >
              {member.bio}
            </p>
          )}

          {/* Skills */}
          {member.skills && member.skills.length > 0 && (
            <div className="mb-4">
              <div className="flex flex-wrap gap-1 justify-center">
                {member.skills.slice(0, 3).map((skill: string, skillIndex: number) => (
                  <span
                    key={skillIndex}
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ 
                      backgroundColor: colors.accent,
                      opacity: 0.2,
                      color: colors.accent
                    }}
                  >
                    {skill}
                  </span>
                ))}
                {member.skills.length > 3 && (
                  <span
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ 
                      backgroundColor: colors.accent,
                      opacity: 0.2,
                      color: colors.accent
                    }}
                  >
                    +{member.skills.length - 3}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Social Links */}
          {member.social && (
            <div className="flex justify-center space-x-3">
              {Object.entries(member.social).map(([platform, url]) => {
                if (!url) return null;
                const urlString = url as string;
                return (
                  <a
                    key={platform}
                    href={platform === 'email' ? `mailto:${urlString}` : urlString}
                    className="p-2 rounded-full transition-all duration-200 hover:transform hover:scale-110"
                    style={{ 
                      backgroundColor: colors.accent,
                      opacity: 0.1,
                      color: colors.accent
                    }}
                    target={platform !== 'email' ? '_blank' : undefined}
                    rel={platform !== 'email' ? 'noopener noreferrer' : undefined}
                  >
                    {socialIcons[platform as keyof typeof socialIcons]}
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Layout-specific rendering
  const renderTeam = () => {
    switch (layout) {
      case 'grid':
        return (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {members.map((member, index) => renderMember(member, index))}
          </div>
        );

      case 'list':
        return (
          <div className="space-y-8">
            {members.map((member, index) => (
              <div 
                key={index}
                className="flex flex-col md:flex-row items-center gap-8 p-8 rounded-xl"
                style={{ backgroundColor: variant === 'dark' ? colors.accent : '#ffffff' }}
              >
                {/* Photo */}
                {member.image && (
                  <div className="flex-shrink-0">
                    <img
                      src={member.image.url}
                      alt={member.image.alt}
                      className="w-32 h-32 rounded-full object-cover border-4"
                      style={{ borderColor: colors.accent }}
                    />
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 text-center md:text-left">
                  <h3 
                    className="text-2xl font-bold mb-2"
                    style={{ color: variant === 'dark' ? '#ffffff' : colors.text }}
                  >
                    {member.name}
                  </h3>
                  <p 
                    className="text-lg font-medium mb-3"
                    style={{ color: colors.accent }}
                  >
                    {member.role}
                  </p>
                  
                  {member.bio && (
                    <p 
                      className="mb-4 leading-relaxed"
                      style={{ color: variant === 'dark' ? '#ffffff' : colors.text, opacity: 0.8 }}
                    >
                      {member.bio}
                    </p>
                  )}

                  {/* Skills and Social in List View */}
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {member.skills && member.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {member.skills.map((skill, skillIndex) => (
                          <span
                            key={skillIndex}
                            className="text-sm px-3 py-1 rounded-full"
                            style={{ 
                              backgroundColor: colors.accent + '20',
                              color: colors.accent
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {member.social && (
                      <div className="flex space-x-3">
                        {Object.entries(member.social).map(([platform, url]) => {
                          if (!url) return null;
                          const urlString = url as string;
                          return (
                            <a
                              key={platform}
                              href={platform === 'email' ? `mailto:${urlString}` : urlString}
                              className="p-2 rounded-full transition-all duration-200 hover:transform hover:scale-110"
                              style={{ 
                                backgroundColor: colors.accent + '10',
                                color: colors.accent
                              }}
                              target={platform !== 'email' ? '_blank' : undefined}
                              rel={platform !== 'email' ? 'noopener noreferrer' : undefined}
                            >
                              {socialIcons[platform as keyof typeof socialIcons]}
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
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
                {members.map((member, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    {renderMember(member, index, true)}
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation */}
            {members.length > 1 && (
              <>
                <button
                  onClick={prevMember}
                  className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200"
                  style={{ backgroundColor: colors.background, color: colors.text }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                
                <button
                  onClick={nextMember}
                  className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200"
                  style={{ backgroundColor: colors.background, color: colors.text }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Dots */}
                <div className="flex justify-center mt-8 space-x-2">
                  {members.map((_, index) => (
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

        {/* Team Members */}
        {renderTeam()}
      </div>
    </section>
  );
} 