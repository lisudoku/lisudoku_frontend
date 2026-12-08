import {
  type GridCheckResult,
  type SudokuConstraints,
  checkSolved as wasmCheckSolved,
  logicalSolve as wasmLogicalSolve,
  availableTechniques,
  type TechniqueKind,
} from 'lisudoku-solver'
import { Grid } from 'src/types/sudoku'
export { bruteSolve, logicalHint } from 'lisudoku-solver'

export const ALL_TECHNIQUE_KINDS = availableTechniques()

export const checkSolved = (constraints: SudokuConstraints, grid: Grid): GridCheckResult => {
  return wasmCheckSolved(constraints, grid.map(row => row.map(cell => cell ?? 0)))
}

export const logicalSolve = (constraints: SudokuConstraints, techniqueKinds?: TechniqueKind[]) => {
  return wasmLogicalSolve(constraints, techniqueKinds ?? ALL_TECHNIQUE_KINDS)
}
