import React from 'react';
import { motion } from 'framer-motion';

const variants = {
    primary: "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20",
    secondary: "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700",
    outline: "border-2 border-slate-700 hover:border-blue-500 text-slate-300 hover:text-blue-500",
    danger: "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/20",
};

const Button = ({ children, variant = "primary", className = "", onClick, type = "button", disabled = false }) => {
    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
        >
            {children}
        </motion.button>
    );
};

export default Button;
