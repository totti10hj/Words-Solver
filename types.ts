export interface SolverState {
  pattern: string[]; // Array of 5 strings, e.g. ["S", "", "I", "", "T"]
  yellows: string[]; // Array of 5 strings, e.g. ["", "L", "A", "", ""] meaning L is not at pos 2, A is not at pos 3
  mustExclude: string;
}

export interface Suggestion {
  word: string;
  translation: string;
}

export enum GameStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}