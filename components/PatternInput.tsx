import React, { useRef, useEffect } from "react";

interface PatternInputProps {
  pattern: string[];
  onChange: (newPattern: string[]) => void;
}

const PatternInput: React.FC<PatternInputProps> = ({ pattern, onChange }) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    // Allow only letters or * or space
    const sanitized = value.toUpperCase().replace(/[^A-Z*]/g, "");
    
    // Handle the specific user request case: pasting "*P**L"
    if (sanitized.length === 5 && index === 0) {
        const chars = sanitized.split('').map(c => c === '*' ? '' : c);
        onChange(chars);
        inputsRef.current[4]?.focus();
        return;
    }

    const val = sanitized.slice(-1); // Take last char if multiple typed

    const newPattern = [...pattern];
    // If user types '*', treat as empty slot
    newPattern[index] = val === '*' ? '' : val;
    onChange(newPattern);

    // Auto-advance focus
    if (val && index < 4) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !pattern[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex gap-2 justify-center mb-6">
      {pattern.map((char, index) => (
        <div key={index} className="relative group">
            <input
            ref={(el) => (inputsRef.current[index] = el)}
            type="text"
            inputMode="text"
            value={char}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={`
                w-14 h-14 sm:w-16 sm:h-16 
                text-3xl font-bold text-center uppercase 
                rounded-md border-2 outline-none transition-all duration-200
                ${
                char
                    ? "bg-wordle-green border-wordle-green text-white animate-pop"
                    : "bg-transparent border-wordle-gray text-white focus:border-gray-400"
                }
            `}
            maxLength={5} // Allow pasting somewhat
            aria-label={`Letter position ${index + 1}`}
            />
            <div className="absolute -bottom-6 w-full text-center text-xs text-gray-500 font-mono">
                {index + 1}
            </div>
        </div>
      ))}
    </div>
  );
};

export default PatternInput;