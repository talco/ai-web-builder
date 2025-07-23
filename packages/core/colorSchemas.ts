import { ColorSchema } from "./siteModel";

// Predefined color schemas
export const colorSchemas: Record<string, ColorSchema> = {
  professional: {
    primary: "#2563eb",
    secondary: "#64748b", 
    accent: "#0ea5e9",
    neutral: {
      50: "#f8fafc",
      100: "#f1f5f9",
      200: "#e2e8f0",
      300: "#cbd5e1",
      400: "#94a3b8",
      500: "#64748b",
      600: "#475569",
      700: "#334155",
      800: "#1e293b",
      900: "#0f172a"
    },
    success: "#059669",
    warning: "#d97706",
    error: "#dc2626"
  },
  
  creative: {
    primary: "#8b5cf6",
    secondary: "#f59e0b",
    accent: "#ec4899",
    neutral: {
      50: "#fefbff",
      100: "#faf5ff",
      200: "#f3e8ff",
      300: "#e9d5ff",
      400: "#c4b5fd",
      500: "#a78bfa",
      600: "#8b5cf6",
      700: "#7c3aed",
      800: "#6d28d9",
      900: "#4c1d95"
    },
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444"
  },

  modern: {
    primary: "#06b6d4",
    secondary: "#84cc16",
    accent: "#f97316",
    neutral: {
      50: "#f0f9ff",
      100: "#e0f2fe",
      200: "#bae6fd",
      300: "#7dd3fc",
      400: "#38bdf8",
      500: "#0ea5e9",
      600: "#0284c7",
      700: "#0369a1",
      800: "#075985",
      900: "#0c4a6e"
    },
    success: "#22c55e",
    warning: "#eab308",
    error: "#ef4444"
  },

  warm: {
    primary: "#ea580c",
    secondary: "#dc2626",
    accent: "#c2410c",
    neutral: {
      50: "#fefaf8",
      100: "#fef2f2",
      200: "#fecaca",
      300: "#fca5a5",
      400: "#f87171",
      500: "#ef4444",
      600: "#dc2626",
      700: "#b91c1c",
      800: "#991b1b",
      900: "#7f1d1d"
    },
    success: "#16a34a",
    warning: "#ca8a04",
    error: "#dc2626"
  },

  minimal: {
    primary: "#374151",
    secondary: "#6b7280",
    accent: "#111827",
    neutral: {
      50: "#f9fafb",
      100: "#f3f4f6",
      200: "#e5e7eb",
      300: "#d1d5db",
      400: "#9ca3af",
      500: "#6b7280",
      600: "#4b5563",
      700: "#374151",
      800: "#1f2937",
      900: "#111827"
    },
    success: "#059669",
    warning: "#d97706",
    error: "#dc2626"
  }
};

// Color variant definitions
export const colorVariants = {
  light: {
    background: "neutral.50",
    text: "neutral.900",
    accent: "primary",
    border: "neutral.200"
  },
  dark: {
    background: "neutral.900",
    text: "neutral.50",
    accent: "primary",
    border: "neutral.700"
  },
  brand: {
    background: "primary",
    text: "neutral.50",
    accent: "accent",
    border: "primary"
  },
  minimal: {
    background: "neutral.100",
    text: "neutral.800",
    accent: "primary",
    border: "neutral.300"
  },
  bold: {
    background: "accent",
    text: "neutral.50",
    accent: "primary",
    border: "accent"
  }
};

// Utility functions
export function getColorValue(schema: ColorSchema, path: string): string {
  const parts = path.split('.');
  let value: any = schema;
  
  for (const part of parts) {
    value = value[part];
    if (value === undefined) {
      console.warn(`Color path "${path}" not found in schema`);
      return schema.primary; // fallback
    }
  }
  
  return value;
}

export function applyColorVariant(
  schema: ColorSchema, 
  variant: string
): Record<string, string> {
  // Check if variant exists in colorVariants
  const validVariant = variant in colorVariants ? variant as keyof typeof colorVariants : 'light';
  
  if (variant !== validVariant) {
    console.warn(`Color variant "${variant}" not found, falling back to "light"`);
  }
  
  const variantConfig = colorVariants[validVariant];
  const result: Record<string, string> = {};
  
  for (const [key, path] of Object.entries(variantConfig)) {
    result[key] = getColorValue(schema, path as string);
  }
  
  return result;
}

export function generateCSSVariables(schema: ColorSchema, prefix = '--'): Record<string, string> {
  const variables: Record<string, string> = {};
  
  // Primary colors
  variables[`${prefix}primary`] = schema.primary;
  variables[`${prefix}secondary`] = schema.secondary;
  variables[`${prefix}accent`] = schema.accent;
  
  // Neutral colors
  Object.entries(schema.neutral).forEach(([key, value]) => {
    variables[`${prefix}neutral-${key}`] = value;
  });
  
  // Status colors
  variables[`${prefix}success`] = schema.success;
  variables[`${prefix}warning`] = schema.warning;
  variables[`${prefix}error`] = schema.error;
  
  return variables;
}

// Check color contrast for accessibility
export function getContrastRatio(color1: string, color2: string): number {
  // Simple contrast calculation (you might want to use a proper library like chroma-js)
  // This is a placeholder implementation
  return 4.5; // Mock return - should implement proper contrast calculation
}

export function isAccessible(foreground: string, background: string): boolean {
  return getContrastRatio(foreground, background) >= 4.5;
} 