import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  disabled,
  ...props 
}) => {
  const baseStyles = "px-4 py-3 rounded-lg font-semibold text-sm transition-all duration-200 active:scale-95 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-dark disabled:bg-gray-400 disabled:shadow-none",
    secondary: "bg-gray-100 dark:bg-gray-700 text-primary dark:text-secondary border border-gray-200 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600",
    danger: "bg-red-500/10 text-red-500 border border-red-500 hover:bg-red-500 hover:text-white",
    ghost: "bg-transparent text-gray-500 hover:text-primary dark:text-gray-400"
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${disabled ? 'opacity-60 cursor-not-allowed active:scale-100' : ''} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;