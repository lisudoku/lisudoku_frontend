import type { SolutionStep } from 'lisudoku-solver'
import { TechniqueDisplay } from 'src/utils/constants'
import { HintLevel } from 'src/reducers/puzzle'
import { computeStepDescription } from 'src/utils/stepsLogic/stepsLogic'
import type { ResolvedSudokuConstraints } from 'src/types/sudoku'

export const StepDescription = (
  { step, hintLevel, constraints }: { step: SolutionStep, hintLevel: HintLevel, constraints: ResolvedSudokuConstraints }
) => (
  <span>
    <b>
      {/* TODO: Need to find a way to make this an <ExternalLink /> without */}
      {/* user accidentally clicking on it */}
      {/* have a tooltip with a link in it? */}
      <span className="text-primary font-bold">{TechniqueDisplay[step.techniqueKind]}</span>
    </b>
    {hintLevel !== HintLevel.Small && (
      <span>
        {' '}
        {computeStepDescription(step, constraints, hintLevel)}
      </span>
    )}
  </span>
)
