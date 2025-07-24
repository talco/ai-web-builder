"use client";
import React, { useState, useEffect } from 'react';
import { SectionMeta, BlockType } from '@core/siteModel';
import { HeroSchema } from '@/components/schemas/HERO';
import { HeroWithImageSchema } from '@/components/schemas/HERO_WITH_IMAGE';
import { FeatureSchema } from '@/components/schemas/FEATURES';
import { ContactSchema } from '@/components/schemas/CONTACT';
import { GallerySchema } from '@/components/schemas/GALLERY';
import { TeamSchema } from '@/components/schemas/TEAM';
import { TestimonialsWithPhotosSchema } from '@/components/schemas/TESTIMONIALS_WITH_PHOTOS';
import { ServicesWithIconsSchema } from '@/components/schemas/SERVICES_WITH_ICONS';
import { z } from 'zod';

interface PropertyEditorProps {
  section: SectionMeta | null;
  onSectionUpdate: (sectionId: string, newData: any) => void;
  onClose: () => void;
}

const BLOCK_SCHEMAS = {
  HERO: HeroSchema,
  HERO_WITH_IMAGE: HeroWithImageSchema,
  FEATURES: FeatureSchema,
  CONTACT: ContactSchema,
  GALLERY: GallerySchema,
  TEAM: TeamSchema,
  TESTIMONIALS_WITH_PHOTOS: TestimonialsWithPhotosSchema,
  SERVICES_WITH_ICONS: ServicesWithIconsSchema,
} as const;

export function PropertyEditor({ section, onSectionUpdate, onClose }: PropertyEditorProps) {
  const [localData, setLocalData] = useState<any>({});
  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update local data when section changes
  useEffect(() => {
    if (section) {
      setLocalData({ ...section.data });
      setIsDirty(false);
      setErrors({});
    }
  }, [section?.id]);

  if (!section) {
    return null;
  }

  const schema = BLOCK_SCHEMAS[section.blockType as keyof typeof BLOCK_SCHEMAS];
  
  const handleFieldChange = (field: string, value: any) => {
    const newData = { ...localData };
    
    // Handle nested fields (e.g., "image.url")
    if (field.includes('.')) {
      const parts = field.split('.');
      let current = newData;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
          current[parts[i]] = {};
        }
        current = current[parts[i]];
      }
      current[parts[parts.length - 1]] = value;
    } else {
      newData[field] = value;
    }
    
    setLocalData(newData);
    setIsDirty(true);
    
    // Validate the field
    try {
      schema.parse(newData);
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldError = error.errors.find(e => e.path.join('.') === field);
        if (fieldError) {
          setErrors(prev => ({
            ...prev,
            [field]: fieldError.message
          }));
        }
      }
    }
  };

  const handleSave = () => {
    try {
      schema.parse(localData);
      onSectionUpdate(section.id, localData);
      setIsDirty(false);
      setErrors({});
      
      // Show success feedback
      const successMessage = document.createElement('div');
      successMessage.textContent = '✅ Changes saved & JSON updated!';
      successMessage.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50 animate-pulse';
      document.body.appendChild(successMessage);
      
      setTimeout(() => {
        successMessage.remove();
      }, 2000);
      
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMap: Record<string, string> = {};
        error.errors.forEach(err => {
          errorMap[err.path.join('.')] = err.message;
        });
        setErrors(errorMap);
      }
    }
  };

  const handleCancel = () => {
    setLocalData({ ...section.data });
    setIsDirty(false);
    setErrors({});
  };

  const renderField = (key: string, value: any, path: string = '') => {
    const fullPath = path ? `${path}.${key}` : key;
    const error = errors[fullPath];
    
    if (typeof value === 'string') {
      return (
        <div key={fullPath} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </label>
          {key.includes('description') || key.includes('content') || key.includes('bio') ? (
            <textarea
              value={value}
              onChange={(e) => handleFieldChange(fullPath, e.target.value)}
              className={`w-full p-2 border rounded-md ${error ? 'border-red-500' : 'border-gray-300'}`}
              rows={3}
            />
          ) : (
            <input
              type={key.includes('email') ? 'email' : key.includes('url') || key.includes('href') ? 'url' : 'text'}
              value={value}
              onChange={(e) => handleFieldChange(fullPath, e.target.value)}
              className={`w-full p-2 border rounded-md ${error ? 'border-red-500' : 'border-gray-300'}`}
            />
          )}
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
      );
    }
    
    if (typeof value === 'number') {
      return (
        <div key={fullPath} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </label>
          <input
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(fullPath, parseFloat(e.target.value))}
            className={`w-full p-2 border rounded-md ${error ? 'border-red-500' : 'border-gray-300'}`}
          />
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
      );
    }
    
    if (typeof value === 'boolean') {
      return (
        <div key={fullPath} className="mb-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={value}
              onChange={(e) => handleFieldChange(fullPath, e.target.checked)}
              className="mr-2"
            />
            <span className="text-sm font-medium text-gray-700">
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </span>
          </label>
        </div>
      );
    }
    
    if (Array.isArray(value)) {
      return (
        <div key={fullPath} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </label>
          <div className="border rounded-md p-2 bg-gray-50">
            <p className="text-xs text-gray-600 mb-2">{value.length} items</p>
            <button
              type="button"
              className="text-blue-600 text-xs hover:underline"
              onClick={() => {
                // TODO: Implement array editor modal
                alert('Array editing will be implemented in a modal');
              }}
            >
              Edit items
            </button>
          </div>
        </div>
      );
    }
    
    if (typeof value === 'object' && value !== null) {
      return (
        <div key={fullPath} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </label>
          <div className="border rounded-md p-3 bg-gray-50">
            {Object.entries(value).map(([subKey, subValue]) => 
              renderField(subKey, subValue, fullPath)
            )}
          </div>
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-xl border-l border-gray-200 z-40 overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Edit {section.blockType.replace('_', ' ')}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        <p className="text-sm text-gray-600 mt-1">Section ID: {section.id}</p>
        {isDirty && (
          <div className="mt-2 flex items-center text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse mr-2"></div>
            Unsaved changes • JSON will update when saved
          </div>
        )}
      </div>
      
      <div className="p-4">
        {Object.entries(localData).map(([key, value]) => renderField(key, value))}
        
        {/* Layout and Styling Options */}
        <div className="border-t pt-4 mt-6">
          <h3 className="text-md font-medium text-gray-900 mb-3">Layout & Style</h3>
          
          {/* Variant */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Variant</label>
            <select
              value={section.variant || 'default'}
              onChange={(e) => handleFieldChange('variant', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="default">Default</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="brand">Brand</option>
              <option value="minimal">Minimal</option>
              <option value="bold">Bold</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Save/Cancel Actions */}
      {isDirty && (
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200">
          <div className="flex space-x-2">
            <button
              onClick={handleSave}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
            >
              Save Changes
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
} 