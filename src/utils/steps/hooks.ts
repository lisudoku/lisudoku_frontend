import { useMemo } from 'react'
import type { SolutionStep } from 'lisudoku-solver'
import { CustomGraphicsItem } from 'src/components/Puzzle/SudokuGridGraphics/CustomGraphics/CustomGraphics'
import { computeStepHighlights } from './stepDefinitions'
import type { ResolvedSudokuConstraints } from 'src/types/sudoku'

export const useStepCustomGraphics = (
  { step, constraints, disabled }: { step?: SolutionStep, constraints?: ResolvedSudokuConstraints, disabled?: boolean }
): CustomGraphicsItem[] =>
  useMemo(() => {
    if (step === undefined || constraints === undefined || disabled) {
      return []
    }

    return computeStepHighlights(step, constraints)
  }, [step, constraints, disabled])
