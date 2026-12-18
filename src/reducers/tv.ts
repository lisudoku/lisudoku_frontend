import { createSlice } from '@reduxjs/toolkit'
import type { CellPosition, SudokuConstraints } from 'lisudoku-solver'
import { type CellMarks, type Grid, type ResolvedSudokuConstraints, SudokuDifficulty, SudokuVariant } from 'src/types/sudoku'
import { camelCaseKeys } from 'src/utils/json'
import { constraintsWithDefaults } from 'src/utils/sudoku'

export type TvPuzzle = {
  tvId: string
  puzzleId: string
  userId: string
  constraints: ResolvedSudokuConstraints
  variant: SudokuVariant
  difficulty: SudokuDifficulty
  grid: Grid
  cellMarks: CellMarks[][]
  selectedCells: CellPosition[]
  solved: boolean
  createdAt: string
  updatedAt: string
}

type TvState = {
  tvPuzzles: TvPuzzle[]
  viewerCount: number,
}

export const tvSlice = createSlice({
  name: 'tv',
  initialState: {
    tvPuzzles: [],
    viewerCount: 0,
  } as TvState,
  reducers: {
    initPuzzles(state, action) {
      const tvPuzzles: TvPuzzle[] = action.payload.tv_puzzles.map((apiTvPuzzle: any): TvPuzzle => {
        const tvPuzzle: Omit<TvPuzzle, 'constraints'> & { constraints: SudokuConstraints } = {
          ...camelCaseKeys(apiTvPuzzle),
          // grid has to be handled separately because of jcc
          grid: apiTvPuzzle.grid,
          selectedCells: apiTvPuzzle.selected_cells ?? [], // smooth transition from previous data
        }
        const resolvedTvPuzzle: TvPuzzle = {
          ...tvPuzzle,
          constraints: constraintsWithDefaults(tvPuzzle.constraints),
        }
        return resolvedTvPuzzle
      })
      state.tvPuzzles = tvPuzzles
      state.viewerCount = action.payload.viewer_count
    },
    updatePuzzle(state, action) {
      const apiTvPuzzle = action.payload
      const tvPuzzle: Omit<TvPuzzle, 'constraints'> & { constraints: SudokuConstraints } = {
        ...camelCaseKeys(apiTvPuzzle),
        // Grid has to be handled separately
        grid: apiTvPuzzle.grid,
      }

      const { tvId, grid, cellMarks, selectedCells, solved, updatedAt } = tvPuzzle

      const existingPuzzle = state.tvPuzzles.find((puzzle) => puzzle.tvId === tvId)

      if (existingPuzzle) {
        state.tvPuzzles = state.tvPuzzles.map(tvPuzzle => {
          if (tvPuzzle.tvId === tvId) {
            return {
              ...tvPuzzle,
              grid,
              cellMarks,
              selectedCells,
              solved,
              updatedAt,
            }
          } else {
            return tvPuzzle
          }
        })
        return
      }

      const resolvedTvPuzzle: TvPuzzle = {
        ...tvPuzzle,
        constraints: constraintsWithDefaults(tvPuzzle.constraints),
      }

      const { createdAt, constraints, variant, difficulty } = resolvedTvPuzzle
      console.assert(createdAt && constraints && variant && difficulty)

      state.tvPuzzles.unshift(resolvedTvPuzzle)
    },
    removePuzzles(state, action) {
      const ids = action.payload
      state.tvPuzzles = state.tvPuzzles.filter(tvPuzzle => {
        return !ids.includes(tvPuzzle.tvId)
      })
    },
    updateViewerCount(state, action) {
      state.viewerCount = action.payload
    },
  },
})

export const {
  initPuzzles, updatePuzzle, removePuzzles, updateViewerCount,
} = tvSlice.actions

export default tvSlice.reducer
