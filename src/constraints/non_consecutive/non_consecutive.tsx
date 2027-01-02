import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChartSimple } from '@fortawesome/free-solid-svg-icons'
import type { CellErrorSet, ConstraintDefinition } from '../types'
import { SudokuVariant } from 'src/types/sudoku'
import { CellValueComparator, getAdjacentPeers, getErrorSetsBetween, UNKNOWN_VALIDATION_RESULT } from '../utils'
import { getAllCells, isCellCompletelyEmpty } from 'src/utils/sudoku'

export const nonConsecutiveConstraint: ConstraintDefinition = {
  icon: <FontAwesomeIcon icon={faChartSimple} size="sm" title="Non-Consecutive" />,
  label: 'Non-Consecutive',
  description: () => 'Digits placed in adjacent cells must not be consecutive.',
  isGlobal: true,
  dataKey: 'nonConsecutive',
  isActiveInConstraints: ({ constraints }) => Boolean(constraints.nonConsecutive),
  variant: () => SudokuVariant.NonConsecutive,
  graphics: null,
  cellPeers: () => [],
  areaCells: () => [],
  areaDisplay: () => '',
  errors: ({ constraints, valuesGrid, cellMarksGrid }) => {
    const errorSets: CellErrorSet[] = []

    for (const cell of getAllCells(constraints.gridSize)) {
      if (isCellCompletelyEmpty(cell, valuesGrid, cellMarksGrid)) {
        continue
      }
      const peers = getAdjacentPeers(cell, constraints.gridSize)
      for (const peer of peers) {
        if (isCellCompletelyEmpty(peer, valuesGrid, cellMarksGrid)) {
          continue
        }

        const currentErrorSets = getErrorSetsBetween(
          cell, peer, nonConsecutiveComparator,
          valuesGrid, cellMarksGrid,
        )

        errorSets.push(...currentErrorSets)
      }
    }

    return errorSets
  },
  removeConstraintsAtCell: () => {},
  expandCurrentConstraintAtCell: () => false,
  validateCurrentConstraint: () => UNKNOWN_VALIDATION_RESULT,
  prepareCurrentConstraint: () => null,
}

const nonConsecutiveComparator: CellValueComparator = (a: number, b: number) => Math.abs(a - b) === 1
