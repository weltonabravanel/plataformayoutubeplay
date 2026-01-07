import { format, formatDistanceToNow as fnsFormatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Format distance to now in Portuguese
export const formatDistanceToNow = (date) => {
  try {
    return fnsFormatDistanceToNow(date, {
      addSuffix: true,
      locale: ptBR
    });
  } catch (error) {
    console.warn('Error formatting date:', error);
    return 'Data inválida';
  }
};

// Format date in Brazilian format
export const formatDate = (date, formatString = 'dd/MM/yyyy') => {
  try {
    return format(date, formatString, { locale: ptBR });
  } catch (error) {
    console.warn('Error formatting date:', error);
    return 'Data inválida';
  }
};

// Animation variants for Framer Motion
export const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
};

export const slideInLeft = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 }
};

export const slideInRight = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 20 }
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9 }
};

// Stagger animation for lists
export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export const staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.3
    }
  }
};

// Hover animations
export const hoverScale = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 }
};

export const hoverLift = {
  whileHover: { y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
  whileTap: { y: 0 }
};

// Page transition variants
export const pageTransition = {
  initial: { opacity: 0, x: 20 },
  animate: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut'
    }
  },
  exit: { 
    opacity: 0, 
    x: -20,
    transition: {
      duration: 0.2,
      ease: 'easeIn'
    }
  }
};

// Modal animations
export const modalOverlay = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2 }
};

export const modalContent = {
  initial: { opacity: 0, scale: 0.9, y: 20 },
  animate: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut'
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.9, 
    y: 20,
    transition: {
      duration: 0.2,
      ease: 'easeIn'
    }
  }
};

// Utility functions for animations
export const createStaggerDelay = (index, baseDelay = 0.1) => {
  return Math.min(index * baseDelay, 0.5); // Cap at 0.5s
};

export const createSpringTransition = (stiffness = 300, damping = 30) => {
  return {
    type: 'spring',
    stiffness,
    damping
  };
};

// Brazilian number formatting
export const formatNumber = (num) => {
  if (!num) return '0';
  const number = parseInt(num);
  return number.toLocaleString('pt-BR');
};

export const formatCompactNumber = (num) => {
  if (!num) return '0';
  const number = parseInt(num);
  if (number >= 1000000) {
    return `${(number / 1000000).toFixed(1)}M`;
  } else if (number >= 1000) {
    return `${(number / 1000).toFixed(1)}K`;
  }
  return number.toLocaleString('pt-BR');
};