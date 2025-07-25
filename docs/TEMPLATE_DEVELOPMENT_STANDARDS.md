# Template Development Standards

## 🧩 Template Creation Workflow

### **1. Define User Need**
Before creating a template, identify:
- **Target Audience**: Who will use this template?
- **Business Context**: What industry/use case does it serve?
- **Content Requirements**: What data does it need?
- **Visual Variations**: What layouts should be supported?

### **2. Template Structure Requirements**

#### **Zod Schema** (`components/schemas/`)
```typescript
import { z } from "zod";

export const TemplateNameSchema = z.object({
  // Core content (always required)
  title: z.string().min(1, "Title is required"),
  
  // Optional content with defaults
  description: z.string().optional(),
  
  // Complex nested data
  items: z.array(z.object({
    heading: z.string(),
    text: z.string(),
    imageUrl: z.string().url().optional(),
  })).min(1),
  
  // Enums for controlled values
  layout: z.enum(["grid", "list", "carousel"]).default("grid")
});

export type TemplateNameData = z.infer<typeof TemplateNameSchema>;
```

#### **React Component** (`components/blocks/`)
```typescript
"use client"; // Only if using hooks/interactions

import React from "react";
import Image from "next/image";
import { cn } from "@core/lib/utils";
import { Button } from "@core/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@core/components/ui/card";
import { Badge } from "@core/components/ui/badge";
import { colorSchemas, applyColorVariant } from "@core/colorSchemas";
import { TemplateNameData, TemplateNameSchema } from "@/components/schemas/TemplateNameSchema";

interface TemplateNameProps {
  data: TemplateNameData;
  variant?: "light" | "dark" | "brand" | "minimal";
  theme?: ColorSchema;
  colorOverrides?: Record<string, string>;
}

export default function TemplateName({ 
  data, 
  variant = "light", 
  theme, 
  colorOverrides = {} 
}: TemplateNameProps) {
  // Validate data with Zod
  const validatedData = TemplateNameSchema.parse(data);
  
  // Apply color variant
  const colors = theme ? applyColorVariant(theme, variant) : {};
  
  // Layout-specific classes
  const layoutClasses = {
    grid: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
    list: "space-y-6",
    carousel: "flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory"
  };

  return (
    <section 
      className={cn("py-12 px-4", className)}
      style={{
        backgroundColor: colorOverrides.background || colors.background,
        color: colorOverrides.text || colors.text,
      }}
      aria-labelledby="template-title"
    >
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 
            id="template-title" 
            className="text-3xl font-bold mb-4"
            style={{ color: colorOverrides.heading || colors.accent }}
          >
            {validatedData.title}
          </h2>
          
          {validatedData.description && (
            <p className="text-lg opacity-80 max-w-2xl mx-auto">
              {validatedData.description}
            </p>
          )}
        </div>

        <div className={layoutClasses[validatedData.layout]}>
          {validatedData.items.map((item, index) => (
            <Card 
              key={index}
              className="overflow-hidden hover:shadow-lg transition-shadow duration-300"
            >
              {item.imageUrl && (
                <div className="aspect-video relative overflow-hidden">
                  <Image
                    src={item.imageUrl}
                    alt={item.heading}
                    fill
                    className="object-cover transition-transform duration-300 hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              )}
              
              <CardContent className="p-6">
                <CardTitle className="mb-3 text-xl">
                  {item.heading}
                </CardTitle>
                
                <p className="text-muted-foreground mb-4">
                  {item.text}
                </p>
                
                <Button variant="outline" size="sm">
                  Learn More
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
```

## 🎨 shadcn/ui Integration Standards

### **Required Components**
Always use shadcn/ui components instead of custom HTML elements:

```typescript
// ✅ Good: Use shadcn/ui components
import { Button } from "@core/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@core/components/ui/card";
import { Badge } from "@core/components/ui/badge";
import { Input } from "@core/components/ui/input";
import { Textarea } from "@core/components/ui/textarea";
import { Label } from "@core/components/ui/label";

// ❌ Avoid: Raw HTML elements for UI
<button className="...">Click me</button>
<div className="border rounded p-4">...</div>
```

### **Component Usage Patterns**

#### **Cards for Content Blocks**
```typescript
<Card className="overflow-hidden hover:shadow-lg transition-shadow">
  <CardHeader>
    <CardTitle>{item.title}</CardTitle>
  </CardHeader>
  <CardContent>
    <p>{item.description}</p>
    <Button variant="outline" className="mt-4">
      Learn More
    </Button>
  </CardContent>
</Card>
```

#### **Buttons with Consistent Styling**
```typescript
// Primary actions
<Button size="lg" className="gap-2">
  <PlusIcon className="h-4 w-4" />
  Get Started
</Button>

// Secondary actions  
<Button variant="outline" size="sm">
  Learn More
</Button>

// Destructive actions
<Button variant="destructive">
  Delete
</Button>
```

#### **Badges for Status/Categories**
```typescript
<Badge variant="default">{item.category}</Badge>
<Badge variant="secondary">{item.status}</Badge>
<Badge variant="outline">{item.type}</Badge>
```

### **Form Elements**
```typescript
<div className="space-y-4">
  <div>
    <Label htmlFor="title">Title</Label>
    <Input 
      id="title"
      value={data.title}
      onChange={(e) => updateData({ title: e.target.value })}
      placeholder="Enter title..."
    />
  </div>
  
  <div>
    <Label htmlFor="description">Description</Label>
    <Textarea 
      id="description"
      value={data.description}
      onChange={(e) => updateData({ description: e.target.value })}
      placeholder="Enter description..."
      rows={3}
    />
  </div>
</div>
```

## 🎨 Design System Guidelines

### **Layout Variants**
Every template should support multiple layouts:
- **Grid**: Organized in columns (`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3`)
- **List**: Vertical stacking (`space-y-6`)
- **Carousel**: Horizontal scrolling (`flex overflow-x-auto gap-6`)
- **Masonry**: Pinterest-style (use CSS Grid or Flexbox)

### **Color Variants**
- **Light**: Default, clean background
- **Dark**: Dark theme with light text
- **Brand**: Uses primary brand colors
- **Minimal**: Reduced color, emphasis on typography

### **Responsive Design with shadcn/ui**
```typescript
// Always include responsive classes
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
  {/* Mobile: 1 col, Tablet: 2 cols, Desktop: 3 cols */}
</div>

// Responsive button sizes
<Button 
  size="sm" 
  className="md:size-default lg:size-lg"
>
  Responsive Button
</Button>
```

## 🤖 AI Action Integration

### **Template Actions Declaration**
Each template should declare its AI capabilities in `packages/core/templateActions.ts`:

```typescript
export const TEMPLATE_NAME_ACTIONS: TemplateActionDeclaration = {
  templateType: "TEMPLATE_NAME",
  capabilities: {
    canGenerateContent: true,
    canOptimizeImages: true,
    canSuggestLayout: true,
    canPersonalize: false
  },
  actions: {
    generateContent: {
      name: "Generate Content",
      description: "Create sample content for this template",
      schema: GenerateContentSchema,
      limitations: ["Requires business context", "Max 10 items"]
    },
    optimizeLayout: {
      name: "Optimize Layout", 
      description: "Suggest optimal layout based on content",
      schema: OptimizeLayoutSchema,
      suggestions: ["Grid for many items", "List for detailed content"]
    }
  }
};
```

## 🏗️ Component Best Practices

### **Performance with shadcn/ui**
- Use `next/image` for all images with proper `alt` text
- Implement lazy loading for non-critical content
- Leverage shadcn/ui's built-in optimizations

```typescript
// Optimized image with shadcn Card
<Card className="overflow-hidden">
  <div className="aspect-video relative">
    <Image
      src={item.imageUrl}
      alt={item.title}
      fill
      className="object-cover"
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      priority={index < 3} // Prioritize first 3 images
    />
  </div>
  <CardContent className="p-6">
    <CardTitle>{item.title}</CardTitle>
  </CardContent>
</Card>
```

### **Accessibility with shadcn/ui**
```typescript
// shadcn/ui components include accessibility by default
<Button 
  aria-label="Open gallery item"
  className="focus:ring-2 focus:ring-primary"
>
  View Details
</Button>

// Semantic HTML with shadcn/ui
<section aria-labelledby="section-title">
  <CardHeader>
    <CardTitle id="section-title">{data.title}</CardTitle>
  </CardHeader>
  
  <div role="list" className="grid gap-6">
    {data.items.map((item, index) => (
      <Card key={index} role="listitem">
        <CardContent>
          {/* Content */}
        </CardContent>
      </Card>
    ))}
  </div>
</section>
```

### **Error Handling with shadcn/ui**
```typescript
// Graceful degradation with Cards
{data.items?.length > 0 ? (
  data.items.map((item, index) => (
    <Card key={index}>
      <CardContent>
        {/* Render items */}
      </CardContent>
    </Card>
  ))
) : (
  <Card className="p-8">
    <CardContent className="text-center">
      <p className="text-muted-foreground">No items to display</p>
      <Button variant="outline" className="mt-4">
        Add Item
      </Button>
    </CardContent>
  </Card>
)}
```

## 📱 Mobile-First Implementation

### **Responsive shadcn/ui Patterns**
```typescript
// Responsive cards
<Card className="w-full md:w-1/2 lg:w-1/3">

// Responsive buttons
<div className="flex flex-col sm:flex-row gap-4">
  <Button className="w-full sm:w-auto">Primary</Button>
  <Button variant="outline" className="w-full sm:w-auto">Secondary</Button>
</div>

// Responsive spacing
<div className="space-y-4 md:space-y-6 lg:space-y-8">
```

### **Touch-Friendly Design**
```typescript
// shadcn/ui buttons are touch-friendly by default
<Button size="lg" className="min-h-[44px] touch-manipulation">
  Touch-Friendly Button
</Button>

// Touch-friendly card interactions
<Card className="cursor-pointer hover:shadow-lg active:scale-[0.98] transition-all">
  <CardContent className="p-6">
    {/* Content */}
  </CardContent>
</Card>
```

## ✅ Template Checklist

Before completing a template:
- [ ] **Zod schema** with proper validation
- [ ] **shadcn/ui components** used throughout (no raw HTML)
- [ ] **React component** with all variants
- [ ] **Responsive design** (mobile-first with breakpoints)
- [ ] **Accessibility features** (ARIA, keyboard nav, semantic HTML)
- [ ] **Error handling** and fallbacks with shadcn/ui Cards
- [ ] **AI action declarations** in templateActions.ts
- [ ] **Performance optimizations** (Image optimization, lazy loading)
- [ ] **TypeScript type safety** with proper interfaces
- [ ] **Realistic sample data** for testing
- [ ] **Documentation** in code comments

## 🎯 shadcn/ui Quick Reference

### **Essential Components**
```typescript
// Layout
import { Card, CardContent, CardHeader, CardTitle } from "@core/components/ui/card";

// Actions  
import { Button } from "@core/components/ui/button";

// Data Display
import { Badge } from "@core/components/ui/badge";

// Forms
import { Input } from "@core/components/ui/input";
import { Textarea } from "@core/components/ui/textarea";
import { Label } from "@core/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@core/components/ui/select";

// Navigation
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@core/components/ui/tabs";

// Overlays
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@core/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@core/components/ui/sheet";

// Utilities
import { ScrollArea } from "@core/components/ui/scroll-area";
import { cn } from "@core/lib/utils";
```

### **Styling Utilities**
```typescript
// Combine classes with cn()
className={cn(
  "base-classes",
  {
    "conditional-class": condition,
    "another-class": anotherCondition
  },
  additionalClasses
)}

// Theme-aware styling
<Card className="border-border bg-card text-card-foreground">
  <CardContent className="text-muted-foreground">
    Content with theme-aware colors
  </CardContent>
</Card>
```

This ensures all templates follow consistent, professional standards using shadcn/ui components while maintaining accessibility, performance, and developer experience! 🎨✨ 