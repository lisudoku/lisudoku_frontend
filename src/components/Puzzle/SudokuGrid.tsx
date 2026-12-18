import type { CellPosition } from 'lisudoku-solver'
import { useCallback } from 'react'
import LoadingSpinner from '../../design_system/LoadingSpinner'
import type { CellMarks, Grid, ResolvedSudokuConstraints } from 'src/types/sudoku'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons'
import { useCellSize } from 'src/utils/misc'
import { CustomGraphicsItem } from './SudokuGridGraphics/CustomGraphics/CustomGraphics'
import { SudokuConstraintsGraphics } from './SudokuGridGraphics'

const SudokuGrid = ({
  constraints, grid, cellMarks, selectedCells, checkErrors = false, loading, onCellClick,
  cellSize: propsCellSize, customGraphics, borderHighlightColor,
  paused, onUnpause,
}: SudokuGridProps) => {
  const computedCellSize = useCellSize(constraints.gridSize)
  const cellSize = propsCellSize ?? computedCellSize

  const handleUnpause = useCallback(() => { onUnpause?.() }, [onUnpause])

  return (
    <div className="cursor-default select-none touch-none" data-hb-name="sudoku-grid">
      <div className="relative" data-hb-name="sudoku-grid-inner">
        <SudokuConstraintsGraphics
          constraints={constraints}
          grid={grid}
          cellMarks={cellMarks}
          cellSize={cellSize}
          checkErrors={checkErrors}
          selectedCells={selectedCells}
          onCellClick={onCellClick}
          customGraphics={customGraphics}
          borderHighlightColor={borderHighlightColor}
        />
        {(loading || paused) && (
          <div className="absolute inset-0 flex items-center justify-center backdrop-blur-md">
            {loading && <LoadingSpinner />}
            {paused && (
              <FontAwesomeIcon icon={faCirclePlay}
                                size="5x"
                                onClick={handleUnpause}
                                className="cursor-pointer" />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

SudokuGrid.defaultProps = {
  paused: false,
}

export type SudokuGridProps = {
  constraints: ResolvedSudokuConstraints
  grid?: Grid
  cellMarks?: CellMarks[][]
  selectedCells?: CellPosition[]
  checkErrors?: boolean
  loading?: boolean
  onCellClick?: (cell: CellPosition, ctrl: boolean, isClick: boolean, doubleClick: boolean) => void
  cellSize?: number
  paused?: boolean
  onUnpause?: Function
  customGraphics?: CustomGraphicsItem[]
  borderHighlightColor?: string
}

export default SudokuGrid
