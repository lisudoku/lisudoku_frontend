import type { SudokuBruteSolveResult, SudokuConstraints, SudokuLogicalSolveResult, TechniqueKind } from 'lisudoku-solver'
import { SolverType } from 'src/types/wasm'

export interface WorkerSolverRequest {
  constraints: SudokuConstraints
  solverType: SolverType
  activeTechniqueKinds?: TechniqueKind[]
}

export type WorkerSolutionResponse =
  | { solverType: SolverType.Brute, solution: SudokuBruteSolveResult, error?: never }
  | { solverType: SolverType.Brute, solution?: never, error: string }
  | { solverType: SolverType.Logical, solution: SudokuLogicalSolveResult, error?: never }
  | { solverType: SolverType.Logical, solution?: never, error: string }
