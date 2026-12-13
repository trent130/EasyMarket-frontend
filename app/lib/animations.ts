// Tailwind animation utilities for consistent transitions

export const animations = {
  // Fade animations
  fadeIn: "animate-in fade-in duration-standard",
  fadeOut: "animate-out fade-out duration-standard",
  
  // Slide animations
  slideInFromTop: "animate-in slide-in-from-top duration-slow",
  slideInFromBottom: "animate-in slide-in-from-bottom duration-slow",
  slideInFromLeft: "animate-in slide-in-from-left duration-slow",
  slideInFromRight: "animate-in slide-in-from-right duration-slow",
  
  // Scale animations
  scaleIn: "animate-in zoom-in duration-standard",
  scaleOut: "animate-out zoom-out duration-standard",
  
  // Hover effects
  hoverScale: "transition-transform hover:scale-[1.02] duration-fast ease-out",
  hoverLift: "transition-transform hover:-translate-y-1 duration-standard ease-out",
  hoverGlow: "transition-shadow hover:shadow-xl duration-standard ease-out",
  
  // Loading animations
  pulse: "animate-pulse",
  spin: "animate-spin",
  bounce: "animate-bounce",
  
  // Smooth transitions
  smooth: "transition-colors duration-standard ease-out",
  smoothSlow: "transition-opacity duration-slow ease-out",
  smoothFast: "transition-transform duration-fast ease-out",
};

// Helper to combine animation classes
export function getAnimationClasses(...animations: string[]) {
  return animations.join(' ');
}
