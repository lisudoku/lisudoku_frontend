import { createSlice } from '@reduxjs/toolkit'
import { CellPosition, SudokuConstraints } from 'lisudoku-solver'
import { CellMarks, Grid, SudokuDifficulty, SudokuVariant } from 'src/types/sudoku'
import { camelCaseKeys } from 'src/utils/json'

export type TvPuzzle = {
  tvId: string
  puzzleId: string
  userId: string
  constraints: SudokuConstraints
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
      const tvPuzzles = action.payload.tv_puzzles.map((tvPuzzle: any) => ({
        ...camelCaseKeys(tvPuzzle),
        // grid has to be handled separately because of jcc
        grid: tvPuzzle.grid,
        selectedCells: tvPuzzle.selected_cells ?? [], // smooth transition from previous data
      }))
      state.tvPuzzles = tvPuzzles
      state.viewerCount = action.payload.viewer_count
    },
    updatePuzzle(state, action) {
      const data = action.payload

      // Grid has to be handled separately
      const grid = data.grid

      const tvPuzzle = camelCaseKeys(data)
      tvPuzzle.grid = grid
      const { tvId, cellMarks, selectedCells, solved, updatedAt } = tvPuzzle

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

      const { createdAt, constraints, variant, difficulty } = tvPuzzle
      console.assert(createdAt && constraints && variant && difficulty)

      state.tvPuzzles.unshift(tvPuzzle)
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
