import { detectConstraintIcons } from 'src/constraints/utils'
import type { ResolvedSudokuConstraints } from 'src/types/sudoku'

export const PuzzleCardIcons = ({ constraints }: { constraints: ResolvedSudokuConstraints }) => (
  <div className="flex gap-x-1">
    {detectConstraintIcons(constraints).map((constraintIcon, index) => (
      <span key={index}>{constraintIcon}</span>
    ))}
  </div>
)
