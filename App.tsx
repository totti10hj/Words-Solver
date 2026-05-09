import React, { useState } from "react";
import { GameStatus, SolverState, Suggestion } from "./types";
import { getWordSuggestions } from "./services/geminiService";
import PatternInput from "./components/PatternInput";
import YellowPositionsInput from "./components/YellowPositionsInput";
import FilterInput from "./components/FilterInput";

const App: React.FC = () => {
  // State
  const [pattern, setPattern] = useState<string[]>(["", "", "", "", ""]);
  // yellows: Array of strings for each position. 
  // e.g. yellows[1] = "A" means 'A' is yellow at position 2 (so the word has A, but not at pos 2)
  const [yellows, setYellows] = useState<string[]>(["", "", "", "", ""]);
  const [mustExclude, setMustExclude] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Handlers
  const handlePatternChange = (newPattern: string[]) => {
    setPattern(newPattern);
  };

  const handleYellowsChange = (newYellows: string[]) => {
    setYellows(newYellows);
  }

  const handleReset = () => {
    setPattern(["", "", "", "", ""]);
    setYellows(["", "", "", "", ""]);
    setMustExclude("");
    setSuggestions([]);
    setStatus(GameStatus.IDLE);
    setErrorMsg(null);
  };

  const handleSolve = async () => {
    // Basic validation
    const hasInput =
      pattern.some((c) => c !== "") ||
      yellows.some((c) => c !== "") ||
      mustExclude.length > 0;

    if (!hasInput) {
      setErrorMsg("Please enter at least one constraint.");
      return;
    }

    setStatus(GameStatus.LOADING);
    setErrorMsg(null);
    setSuggestions([]);

    const solverState: SolverState = {
      pattern,
      yellows,
      mustExclude,
    };

    try {
      const results = await getWordSuggestions(solverState);
      setSuggestions(results);
      setStatus(GameStatus.SUCCESS);
    } catch (error) {
        console.error(error);
      setStatus(GameStatus.ERROR);
      setErrorMsg("Failed to get suggestions from Gemini. Please try again.");
    }
  };

  // SVG Icons
  const SearchIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  );

  const RefreshIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
  );

  return (
    <div className="min-h-screen flex flex-col items-center py-10 px-4 max-w-lg mx-auto">
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tighter mb-2 bg-gradient-to-r from-wordle-green to-wordle-yellow bg-clip-text text-transparent">
          WORD SOLVER
        </h1>
        <p className="text-gray-400 text-sm">
          Powered by Gemini • Use <b>*</b> or <b>space</b> for unknown letters
        </p>
      </header>

      {/* Main Form */}
      <div className="w-full bg-wordle-gray/10 p-6 rounded-2xl border border-wordle-gray/20 shadow-2xl backdrop-blur-sm">
        
        {/* Pattern Input (Green) */}
        <div className="mb-8">
          <div className="flex justify-between items-end mb-2">
            <h2 className="text-sm font-bold text-wordle-green uppercase tracking-wider">
              Known Positions (Green)
            </h2>
            <button 
                onClick={handleReset} 
                className="text-xs text-gray-500 hover:text-white flex items-center gap-1 transition-colors"
            >
                {RefreshIcon} Reset
            </button>
          </div>
          <PatternInput pattern={pattern} onChange={handlePatternChange} />
        </div>

        {/* Yellow Input (New) */}
        <div className="mb-10">
             <h2 className="text-sm font-bold text-wordle-yellow uppercase tracking-wider mb-2">
              Misplaced Letters (Yellow)
            </h2>
            <p className="text-xs text-gray-400 mb-3">
                Enter letters that are in the word but <b>NOT</b> at these positions.
            </p>
            <YellowPositionsInput yellows={yellows} onChange={handleYellowsChange} />
        </div>

        {/* Must Exclude (Gray) */}
        <div className="mb-8">
            <FilterInput
                label="Excluded Letters (Gray)"
                value={mustExclude}
                onChange={setMustExclude}
                colorClass="focus:border-gray-500 text-gray-400"
                placeholder="E.g., XYZ"
            />
        </div>

        {/* Action Button */}
        <button
          onClick={handleSolve}
          disabled={status === GameStatus.LOADING}
          className={`
            w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2
            transition-all transform active:scale-95
            ${
              status === GameStatus.LOADING
                ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                : "bg-white text-black hover:bg-gray-200"
            }
          `}
        >
          {status === GameStatus.LOADING ? (
            <>
              <div className="animate-spin h-5 w-5 border-2 border-gray-400 border-t-transparent rounded-full" />
              Thinking...
            </>
          ) : (
            <>
              {SearchIcon} Find Words
            </>
          )}
        </button>

        {/* Error Message */}
        {errorMsg && (
          <div className="mt-4 p-3 bg-red-900/30 border border-red-800 text-red-200 text-sm rounded-lg text-center">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Results Section */}
      {status === GameStatus.SUCCESS && (
        <div className="w-full mt-8 animate-pop">
          <h3 className="text-xl font-bold mb-4 text-center border-b border-gray-700 pb-2">
            Possible Words ({suggestions.length})
          </h3>
          
          {suggestions.length === 0 ? (
            <div className="text-center text-gray-500 py-8 italic">
                No words found matching these strict criteria. Try removing some constraints.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {suggestions.map((item, idx) => (
                <div
                    key={idx}
                    className="bg-wordle-gray p-2 py-3 rounded-md text-center hover:bg-gray-600 transition-colors cursor-default border border-transparent hover:border-gray-500 flex flex-col justify-center items-center"
                >
                    <span className="font-mono text-xl font-bold tracking-widest">{item.word}</span>
                    <span className="text-xs text-gray-400 mt-1 font-sans">{item.translation}</span>
                </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default App;