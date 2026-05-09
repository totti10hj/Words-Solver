import React, { useRef } from "react";

interface YellowPositionsInputProps {
  yellows: string[];
  onChange: (newYellows: string[]) => void;
}

const YellowPositionsInput: React.FC<YellowPositionsInputProps> = ({ yellows, onChange }) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    // Allow multiple letters, uppercase only
    const val = value.toUpperCase().replace(/[^A-Z]/g, "");
    const newYellows = [...yellows];
    newYellows[index] = val;
    onChange(newYellows);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // If backspace is pressed on an empty input, move to previous
    if (e.key === "Backspace" && !yellows[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex gap-2 justify-center">
      {yellows.map((chars, index) => (
        <div key={index} className="relative group">
            <input
            ref={(el) => (inputsRef.current[index] = el)}
            type="text"
            value={chars}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={`
                w-14 h-14 sm:w-16 sm:h-16
                text-lg sm:text-xl font-bold text-center uppercase tracking-widest
                rounded-md border-2 outline-none transition-all duration-200
                bg-wordle-gray/20 border-wordle-yellow text-wordle-yellow placeholder-yellow-800/50
                focus:bg-wordle-yellow/10 focus:shadow-[0_0_10px_rgba(181,159,59,0.3)]
            `}
            placeholder=""
            aria-label={`Yellow letters (misplaced) at position ${index + 1}`}
            />
             <div className="absolute -bottom-8 w-full text-center text-[10px] text-gray-500 font-mono leading-tight">
                NOT<br/>Pos {index + 1}
            </div>
        </div>
      ))}
    </div>
  );
};

export default YellowPositionsInput;