"use client";
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@core/components/ui/card";
import { Button } from "@core/components/ui/button";
import { Badge } from "@core/components/ui/badge";
import { ScrollArea } from "@core/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@core/components/ui/sheet";
import { Input } from "@core/components/ui/input";
import { 
  Plus, 
  Layout, 
  Image, 
  Users, 
  Star, 
  Grid3X3, 
  MessageSquare,
  Briefcase,
  Camera,
  Mail,
  Search,
  Navigation,
  FileText
} from "lucide-react";

interface BlockTemplate {
  type: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  preview?: string;
  isNew?: boolean;
}

const BLOCK_TEMPLATES: BlockTemplate[] = [
  // Layout Blocks
  {
    type: "LAYOUT",
    name: "Layout Grid",
    description: "Split content into flexible columns and rows",
    icon: <Layout className="h-5 w-5" />,
    category: "Layout",
    isNew: true
  },
  
  // Headers
  {
    type: "HERO",
    name: "Hero Section",
    description: "Simple hero with headline and CTA",
    icon: <FileText className="h-5 w-5" />,
    category: "Headers"
  },
  {
    type: "HERO_WITH_IMAGE",
    name: "Hero with Image",
    description: "Eye-catching header with background image",
    icon: <Image className="h-5 w-5" />,
    category: "Headers"
  },
  
  // Content Blocks
  {
    type: "FEATURES",
    name: "Features",
    description: "Highlight key features or benefits",
    icon: <Grid3X3 className="h-5 w-5" />,
    category: "Content"
  },
  {
    type: "SERVICES_WITH_ICONS",
    name: "Services",
    description: "Showcase services with icons and descriptions",
    icon: <Briefcase className="h-5 w-5" />,
    category: "Content"
  },
  {
    type: "TEAM",
    name: "Team Section",
    description: "Showcase team members with photos",
    icon: <Users className="h-5 w-5" />,
    category: "Content"
  },
  
  // Social Proof
  {
    type: "TESTIMONIALS_WITH_PHOTOS",
    name: "Testimonials",
    description: "Customer reviews with photos",
    icon: <Star className="h-5 w-5" />,
    category: "Social Proof"
  },
  
  // Media
  {
    type: "GALLERY",
    name: "Image Gallery",
    description: "Showcase images in various layouts",
    icon: <Camera className="h-5 w-5" />,
    category: "Media"
  },
  
  // Forms & Contact
  {
    type: "CONTACT",
    name: "Contact Form",
    description: "Get in touch form with contact details",
    icon: <Mail className="h-5 w-5" />,
    category: "Forms"
  },
  
  // Navigation
  {
    type: "NAVIGATION",
    name: "Navigation Bar",
    description: "Site navigation with menu items",
    icon: <Navigation className="h-5 w-5" />,
    category: "Navigation"
  },
  {
    type: "FOOTER",
    name: "Footer",
    description: "Site footer with links and info",
    icon: <Layout className="h-5 w-5" />,
    category: "Navigation"
  }
];

interface BlockLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBlock: (blockType: string, targetId?: string, cellId?: string) => void;
  targetLayoutId?: string;
  targetCellId?: string;
}

export function BlockLibrary({ 
  isOpen, 
  onClose, 
  onAddBlock, 
  targetLayoutId, 
  targetCellId 
}: BlockLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Get unique categories
  const categories = ['all', ...new Set(BLOCK_TEMPLATES.map(block => block.category))];

  // Filter blocks based on category and search
  const filteredBlocks = BLOCK_TEMPLATES.filter(block => {
    const matchesCategory = selectedCategory === 'all' || block.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      block.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  const handleBlockSelect = (blockType: string) => {
    onAddBlock(blockType, targetLayoutId, targetCellId);
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Block
            {targetLayoutId && (
              <Badge variant="outline" className="ml-2">
                To Layout Cell
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100vh-8rem)] mt-6">
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search blocks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="whitespace-nowrap"
              >
                {category === 'all' ? 'All' : category}
              </Button>
            ))}
          </div>

          {/* Block Grid */}
          <ScrollArea className="flex-1">
            <div className="space-y-6">
              {categories
                .filter(cat => cat !== 'all' && (selectedCategory === 'all' || selectedCategory === cat))
                .map(category => {
                  const categoryBlocks = filteredBlocks.filter(block => block.category === category);
                  if (categoryBlocks.length === 0) return null;

                  return (
                    <div key={category}>
                      <h3 className="font-semibold text-sm text-muted-foreground mb-3">
                        {category}
                      </h3>
                      <div className="grid gap-3">
                        {categoryBlocks.map(block => (
                          <Card 
                            key={block.type}
                            className="cursor-pointer hover:bg-accent/50 transition-colors group"
                            onClick={() => handleBlockSelect(block.type)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div className="p-2 bg-primary/10 rounded-md group-hover:bg-primary/20 transition-colors">
                                  {block.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium text-sm">{block.name}</h4>
                                    {block.isNew && (
                                      <Badge variant="secondary" className="text-xs">
                                        New
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                    {block.description}
                                  </p>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Plus className="h-4 w-4 text-primary" />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>

            {filteredBlocks.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground text-sm">
                  No blocks found matching &ldquo;{searchQuery}&rdquo;
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSearchQuery('')}
                  className="mt-2"
                >
                  Clear search
                </Button>
              </div>
            )}
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
} 