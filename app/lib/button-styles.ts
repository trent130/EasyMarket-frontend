// Standardized button variants for consistent styling across the app

export const buttonVariants = {
  // Primary actions
  primary: "bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-4 py-2 rounded-md transition-colors duration-standard disabled:opacity-50 disabled:cursor-not-allowed",
  
  // Secondary actions
  secondary: "bg-secondary hover:bg-secondary/80 text-secondary-foreground font-medium px-4 py-2 rounded-md transition-colors duration-standard",
  
  // Destructive actions
  destructive: "bg-destructive hover:bg-destructive/90 text-destructive-foreground font-medium px-4 py-2 rounded-md transition-colors duration-standard",
  
  // Outline buttons
  outline: "border-2 border-border hover:bg-accent/50 text-foreground font-medium px-4 py-2 rounded-md transition-colors duration-standard",
  
  // Ghost buttons
  ghost: "hover:bg-accent/50 text-foreground font-medium px-4 py-2 rounded-md transition-colors duration-standard",
  
  // Link style
  link: "text-primary hover:text-primary/80 font-medium underline-offset-4 hover:underline",
  
  // Size variants
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
  
  // Icon buttons
  icon: "p-2 rounded-md hover:bg-accent/50 transition-colors duration-standard",
};

// Helper function to combine button classes
export function getButtonClasses(variant: keyof typeof buttonVariants = 'primary', size: 'sm' | 'md' | 'lg' = 'md', className?: string) {
  const baseClasses = "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variantClass = buttonVariants[variant];
  const sizeClass = buttonVariants[size];
  
  return `${baseClasses} ${variantClass} ${sizeClass} ${className || ''}`.trim();
}
