"use client";
import React, { useState } from 'react';
import { PageMeta, NavigationItem } from '@core/siteModel';
import { Card, CardContent, CardHeader, CardTitle } from "@core/components/ui/card";
import { Button } from "@core/components/ui/button";
import { Input } from "@core/components/ui/input";
import { Badge } from "@core/components/ui/badge";
import { ScrollArea } from "@core/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@core/components/ui/dialog";
import { Label } from "@core/components/ui/label";
import { Textarea } from "@core/components/ui/textarea";
import { Switch } from "@core/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@core/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@core/components/ui/select";
import { 
  Plus, 
  Settings, 
  Trash2, 
  Copy, 
  ExternalLink,
  Home,
  Eye,
  EyeOff,
  GripVertical,
  Edit3,
  Globe,
  Shield,
  Search
} from "lucide-react";
import { uid } from '@core/id';

interface PageManagerProps {
  pages: PageMeta[];
  currentPageId: string;
  onPageSelect: (pageId: string) => void;
  onPageAdd: (page: PageMeta) => void;
  onPageUpdate: (page: PageMeta) => void;
  onPageDelete: (pageId: string) => void;
  onPageReorder: (oldIndex: number, newIndex: number) => void;
  onNavigationUpdate: (navigation: NavigationItem[]) => void;
  navigation: NavigationItem[];
}

function PageCard({ 
  page, 
  isActive, 
  onSelect, 
  onEdit, 
  onDelete, 
  onDuplicate 
}: {
  page: PageMeta;
  isActive: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  return (
    <Card 
      className={`cursor-pointer transition-all ${
        isActive ? 'ring-2 ring-primary' : 'hover:bg-accent/50'
      }`}
      onClick={onSelect}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
          
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {page.isHomePage && <Home className="h-4 w-4 text-primary" />}
              <h4 className="font-medium text-sm">{page.title}</h4>
              <div className="flex items-center gap-1">
                {page.settings?.isPublished ? (
                  <Eye className="h-3 w-3 text-green-600" />
                ) : (
                  <EyeOff className="h-3 w-3 text-gray-400" />
                )}
                {page.settings?.isProtected && (
                  <Shield className="h-3 w-3 text-amber-600" />
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs">
                {page.slug === '/' ? 'Home' : page.slug}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {page.sections.length} blocks
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
              className="h-8 w-8 p-0"
            >
              <Settings className="h-3 w-3" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
              className="h-8 w-8 p-0"
            >
              <Copy className="h-3 w-3" />
            </Button>
            {!page.isHomePage && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function PageManager({
  pages,
  currentPageId,
  onPageSelect,
  onPageAdd,
  onPageUpdate,
  onPageDelete,
  onPageReorder,
  onNavigationUpdate,
  navigation
}: PageManagerProps) {
  const [showPageDialog, setShowPageDialog] = useState(false);
  const [editingPage, setEditingPage] = useState<PageMeta | null>(null);
  const [activeTab, setActiveTab] = useState("pages");

  const createNewPage = () => {
    const newPage: PageMeta = {
      id: uid(),
      slug: '/new-page',
      title: 'New Page',
      sections: [],
      meta: {
        title: 'New Page',
        description: '',
        keywords: [],
        robots: 'index,follow'
      },
      settings: {
        isPublished: false,
        isProtected: false,
        hideFromNavigation: false,
        template: 'default'
      },
      order: pages.length
    };
    
    setEditingPage(newPage);
    setShowPageDialog(true);
  };

  const duplicatePage = (page: PageMeta) => {
    const duplicatedPage: PageMeta = {
      ...page,
      id: uid(),
      slug: `${page.slug}-copy`,
      title: `${page.title} (Copy)`,
      isHomePage: false,
      order: pages.length,
      sections: page.sections.map(section => ({
        ...section,
        id: uid()
      }))
    };
    
    onPageAdd(duplicatedPage);
  };

  const savePage = (page: PageMeta) => {
    if (!pages.find(p => p.id === page.id)) {
      onPageAdd(page);
    } else {
      onPageUpdate(page);
    }
    setShowPageDialog(false);
    setEditingPage(null);
  };

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pages" className="gap-2">
            <Globe className="h-4 w-4" />
            Pages
          </TabsTrigger>
          <TabsTrigger value="navigation" className="gap-2">
            <ExternalLink className="h-4 w-4" />
            Navigation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pages" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Site Pages ({pages.length})</h3>
            <Button size="sm" onClick={createNewPage} className="gap-2">
              <Plus className="h-3 w-3" />
              Add Page
            </Button>
          </div>

          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {pages
                .sort((a, b) => a.order - b.order)
                .map((page) => (
                  <PageCard
                    key={page.id}
                    page={page}
                    isActive={currentPageId === page.id}
                    onSelect={() => onPageSelect(page.id)}
                    onEdit={() => {
                      setEditingPage(page);
                      setShowPageDialog(true);
                    }}
                    onDelete={() => onPageDelete(page.id)}
                    onDuplicate={() => duplicatePage(page)}
                  />
                ))}
            </div>
          </ScrollArea>

          {pages.length === 0 && (
            <Card className="p-8 text-center">
              <div className="text-muted-foreground text-sm mb-4">
                No pages yet. Create your first page to get started!
              </div>
              <Button onClick={createNewPage} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Page
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="navigation" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Navigation Menu ({navigation.length})</h3>
            <Button size="sm" className="gap-2">
              <Plus className="h-3 w-3" />
              Add Link
            </Button>
          </div>

          <div className="space-y-2">
            {navigation.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{item.label}</div>
                      <div className="text-xs text-muted-foreground">{item.href}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={item.type === 'internal' ? 'default' : 'secondary'} className="text-xs">
                        {item.type}
                      </Badge>
                      {item.isVisible ? (
                        <Eye className="h-3 w-3 text-green-600" />
                      ) : (
                        <EyeOff className="h-3 w-3 text-gray-400" />
                      )}
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Edit3 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {navigation.length === 0 && (
            <Card className="p-8 text-center">
              <div className="text-muted-foreground text-sm mb-4">
                No navigation items yet. Add links to help visitors navigate your site.
              </div>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Navigation Link
              </Button>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Page Settings Dialog */}
      <Dialog open={showPageDialog} onOpenChange={setShowPageDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPage?.id && pages.find(p => p.id === editingPage.id) ? 'Edit Page Settings' : 'Create New Page'}
            </DialogTitle>
          </DialogHeader>

          {editingPage && (
            <PageSettingsForm
              page={editingPage}
              onSave={savePage}
              onCancel={() => {
                setShowPageDialog(false);
                setEditingPage(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Page Settings Form Component
function PageSettingsForm({ 
  page, 
  onSave, 
  onCancel 
}: {
  page: PageMeta;
  onSave: (page: PageMeta) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState(page);

  const updateField = (path: string, value: any) => {
    const keys = path.split('.');
    const newData = { ...formData };
    let current: any = newData;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    
    setFormData(newData);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <div className="grid gap-4">
            <div>
              <Label htmlFor="title">Page Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Enter page title"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="slug">URL Slug *</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-muted bg-muted text-sm text-muted-foreground">
                  /
                </span>
                <Input
                  id="slug"
                  value={formData.slug.replace('/', '')}
                  onChange={(e) => updateField('slug', '/' + e.target.value.replace(/^\//, ''))}
                  placeholder="page-url"
                  className="rounded-l-none"
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                This will be the URL path for your page
              </p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="seo" className="space-y-4">
          <div className="grid gap-4">
            <div>
              <Label htmlFor="meta-title">Meta Title</Label>
              <Input
                id="meta-title"
                value={formData.meta.title}
                onChange={(e) => updateField('meta.title', e.target.value)}
                placeholder="SEO-optimized page title"
                maxLength={60}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.meta.title.length}/60 characters. Used in search results.
              </p>
            </div>
            
            <div>
              <Label htmlFor="meta-description">Meta Description</Label>
              <Textarea
                id="meta-description"
                value={formData.meta.description}
                onChange={(e) => updateField('meta.description', e.target.value)}
                placeholder="Brief description for search engines"
                rows={3}
                maxLength={160}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.meta.description.length}/160 characters. Shown in search results.
              </p>
            </div>

            <div>
              <Label htmlFor="keywords">Keywords</Label>
              <Input
                id="keywords"
                value={formData.meta.keywords.join(', ')}
                onChange={(e) => updateField('meta.keywords', e.target.value.split(',').map(k => k.trim()).filter(k => k))}
                placeholder="keyword1, keyword2, keyword3"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Separate keywords with commas
              </p>
            </div>

            <div>
              <Label htmlFor="robots">Search Engine Indexing</Label>
              <Select 
                value={formData.meta.robots} 
                onValueChange={(value) => updateField('meta.robots', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="index,follow">Index and Follow (Recommended)</SelectItem>
                  <SelectItem value="noindex,nofollow">No Index, No Follow</SelectItem>
                  <SelectItem value="index,nofollow">Index, No Follow</SelectItem>
                  <SelectItem value="noindex,follow">No Index, Follow</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>Published</Label>
                <p className="text-sm text-muted-foreground">Make this page visible to visitors</p>
              </div>
              <Switch
                checked={formData.settings.isPublished}
                onCheckedChange={(checked) => updateField('settings.isPublished', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label>Hide from Navigation</Label>
                <p className="text-sm text-muted-foreground">Don&apos;t show in navigation menu</p>
              </div>
              <Switch
                checked={formData.settings.hideFromNavigation}
                onCheckedChange={(checked) => updateField('settings.hideFromNavigation', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Password Protected</Label>
                <p className="text-sm text-muted-foreground">Require password to access</p>
              </div>
              <Switch
                checked={formData.settings.isProtected}
                onCheckedChange={(checked) => updateField('settings.isProtected', checked)}
              />
            </div>

            {formData.settings.isProtected && (
              <div>
                <Label htmlFor="password">Page Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.settings.password || ''}
                  onChange={(e) => updateField('settings.password', e.target.value)}
                  placeholder="Enter password"
                />
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-2 mt-6">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          Save Page
        </Button>
      </div>
    </form>
  );
} 