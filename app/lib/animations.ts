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
  hoverScale: "transition-transform hover:scale-105 duration-200",
  hoverLift: "transition-all hover:-translate-y-1 hover:shadow-lg duration-200",
  hoverGlow: "transition-shadow hover:shadow-xl duration-200",
  
  // Loading animations
  pulse: "animate-pulse",
  spin: "animate-spin",
  bounce: "animate-bounce",
  
  // Smooth transitions
  smooth: "transition-all duration-200 ease-in-out",
  smoothSlow: "transition-all duration-300 ease-in-out",
  smoothFast: "transition-all duration-150 ease-in-out",
};

// Helper to combine animation classes
export function getAnimationClasses(...animations: string[]) {
  return animations.join(' ');
}
