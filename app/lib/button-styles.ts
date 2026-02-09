// Standardized button variants for consistent styling across the app

export const buttonVariants = {
  // Primary actions
  primary: "bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
  
  // Secondary actions
  secondary: "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium px-4 py-2 rounded-md transition-colors duration-200",
  
  // Destructive actions
  destructive: "bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-md transition-colors duration-200",
  
  // Outline buttons
  outline: "border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white font-medium px-4 py-2 rounded-md transition-colors duration-200",
  
  // Ghost buttons
  ghost: "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white font-medium px-4 py-2 rounded-md transition-colors duration-200",
  
  // Link style
  link: "text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium underline-offset-4 hover:underline",
  
  // Size variants
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
  
  // Icon buttons
  icon: "p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200",
};

// Helper function to combine button classes
export function getButtonClasses(variant: keyof typeof buttonVariants = 'primary', size: 'sm' | 'md' | 'lg' = 'md', className?: string) {
  const baseClasses = "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variantClass = buttonVariants[variant];
  const sizeClass = buttonVariants[size];
  
  return `${baseClasses} ${variantClass} ${sizeClass} ${className || ''}`.trim();
}
