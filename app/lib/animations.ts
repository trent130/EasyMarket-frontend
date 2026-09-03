// Tailwind animation utilities for consistent transitions

export const animations = {
  // Fade animations
  fadeIn: "animate-in fade-in duration-200",
  fadeOut: "animate-out fade-out duration-200",
  
  // Slide animations
  slideInFromTop: "animate-in slide-in-from-top duration-300",
  slideInFromBottom: "animate-in slide-in-from-bottom duration-300",
  slideInFromLeft: "animate-in slide-in-from-left duration-300",
  slideInFromRight: "animate-in slide-in-from-right duration-300",
  
  // Scale animations
  scaleIn: "animate-in zoom-in duration-200",
  scaleOut: "animate-out zoom-out duration-200",
  
  // Hover effects
  hoverScale: "transition-transform hover:scale-[1.02] duration-150 ease-out",
  hoverLift: "transition-transform hover:-translate-y-1 duration-200 ease-out",
  hoverGlow: "transition-shadow hover:shadow-xl duration-200 ease-out",
  
  // Loading animations
  pulse: "animate-pulse",
  spin: "animate-spin",
  bounce: "animate-bounce",
  
  // Smooth transitions
  smooth: "transition-colors duration-200 ease-out",
  smoothSlow: "transition-opacity duration-300 ease-out",
  smoothFast: "transition-transform duration-150 ease-out",
};

// Helper to combine animation classes
export function getAnimationClasses(...animations: string[]) {
  return animations.join(' ');
}
