import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  fullWidth?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '',
  icon,
  ...props 
}) => {
  const baseStyles = "relative font-bold rounded-[24px] transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 overflow-hidden shadow-sm";
  
  const variants = {
    primary: "bg-primary text-white hover:bg-primary-dark shadow-primary/20",
    secondary: "bg-accent text-primary border border-primary/10",
    outline: "border-2 border-primary text-primary bg-transparent",
    ghost: "bg-gray-100 text-gray-400 cursor-not-allowed",
  };

  const sizes = "py-4 px-8 text-base";

  return (
    <button
      className={`
        ${baseStyles} 
        ${variants[variant]} 
        ${sizes} 
        ${fullWidth ? 'w-full' : ''} 
        ${className}
      `}
      {...props}
    >
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );
};