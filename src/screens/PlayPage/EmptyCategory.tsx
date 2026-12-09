import { sample } from 'es-toolkit/compat'
import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import DifficultySelect from 'src/components/Puzzle/DifficultySelect'
import { VariantSelect } from 'src/components/VariantSelect'
import Button from 'src/design_system/Button'
import Typography from 'src/design_system/Typography'
import { SudokuDifficulty, SudokuVariant } from 'src/types/sudoku'
import {
  SudokuDifficulties, SudokuDifficultyDisplay, SudokuDifficultyRank, SudokuVariantDisplay,
} from 'src/utils/constants'

const CONGRATS_MESSAGES = [
  'What a legend! 💪',
  'Good job! 🧠',
  'Heck yeah! 🔥',
  "Let's go! 🚀",
  'Nailed it! 🎯',
  'Crushing it! 🏆',
  'Too easy! 😎',
  'Piece of cake! 🍰',
]

const EmptyCategory = ({ variant, difficulty }: { variant: SudokuVariant, difficulty: SudokuDifficulty }) => {
  const navigate = useNavigate()

  const onVariantChange = useCallback((variant: SudokuVariant) => {
    navigate(`/play/${variant}/${difficulty}`)
  }, [navigate, difficulty])
  const onDifficultyChange = useCallback((difficulty: SudokuDifficulty) => {
    navigate(`/play/${variant}/${difficulty}`)
  }, [navigate, variant])

  const nextDifficultyRank = SudokuDifficultyRank[difficulty] + 1
  const nextDifficulty = nextDifficultyRank < SudokuDifficulties.length ? SudokuDifficulties[nextDifficultyRank] : undefined

  return (
    <div className="flex flex-col w-full items-center gap-5 py-12 px-6">
      <Typography variant="h2">
        {sample(CONGRATS_MESSAGES)}
      </Typography>
      <div>
        <Typography variant="paragraph">
          You've solved every <b>{SudokuVariantDisplay[variant]} - {SudokuDifficultyDisplay[difficulty]}</b> puzzle. More are coming soon!
        </Typography>
      </div>
      {nextDifficulty && (
        <>
          <Button onClick={() => onDifficultyChange(nextDifficulty)}>
            Advance to {SudokuDifficultyDisplay[nextDifficulty]}
          </Button>
          <Typography variant="paragraph">
            Or pick another variant or difficulty:
          </Typography>
        </>
      )}
      <div className="w-full md:w-40">
        <VariantSelect value={variant} onChange={onVariantChange} />
      </div>
      <div className="w-full md:w-40">
        <DifficultySelect value={difficulty} onChange={onDifficultyChange} />
      </div>
    </div>
  )
}

export default EmptyCategory
