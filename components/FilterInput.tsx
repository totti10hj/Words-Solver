import React from "react";

interface FilterInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  icon?: React.ReactNode;
  colorClass: string;
  placeholder?: string;
}

const FilterInput: React.FC<FilterInputProps> = ({
  label,
  value,
  onChange,
  icon,
  colorClass,
  placeholder,
}) => {
  return (
    <div className="flex flex-col w-full">
      <label className="text-sm font-semibold text-gray-400 mb-1.5 flex items-center gap-2">
        {icon}
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => {
            // Allow letters only
            const val = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            onChange(val);
        }}
        placeholder={placeholder}
        className={`
          w-full p-3 rounded-lg bg-wordle-gray/30 border-2 border-wordle-gray 
          text-white placeholder-gray-600 outline-none
          focus:border-opacity-100 transition-colors tracking-widest uppercase font-bold
          ${colorClass}
        `}
      />
    </div>
  );
};

export default FilterInput;