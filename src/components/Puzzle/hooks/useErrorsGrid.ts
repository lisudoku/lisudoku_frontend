import { useMemo } from 'react'
import type { CellMarks, Grid, ResolvedSudokuConstraints } from 'src/types/sudoku'
import { computeErrors } from 'src/utils/sudoku'

export const useErrorsGrid = (
  checkErrors: boolean, constraints: ResolvedSudokuConstraints, grid?: Grid, cellMarks?: CellMarks[][]
) =>
  useMemo(
    () => computeErrors(checkErrors, constraints, grid, cellMarks),
    [checkErrors, constraints, grid, cellMarks]
  )
