import { createSlice } from '@reduxjs/toolkit'
import type { ExtendedPuzzle, ExtendedResolvedPuzzle } from 'src/types'
import { camelCaseKeys } from 'src/utils/json'
import { constraintsWithDefaults } from 'src/utils/sudoku'

type AdminState = {
  puzzles: ExtendedResolvedPuzzle[]
}

export const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    puzzles: [],
  } as AdminState,
  reducers: {
    responsePuzzles(state, action) {
      state.puzzles = action.payload.map((apiPuzzle: any) => {
        const puzzle: ExtendedPuzzle = camelCaseKeys(apiPuzzle)
        return {
          ...puzzle,
          constraints: constraintsWithDefaults(puzzle.constraints),
        } satisfies ExtendedResolvedPuzzle
      })
    },
    deletePuzzle(state, action) {
      state.puzzles = state.puzzles.filter(puzzle => puzzle.id !== action.payload)
    },
  },
})

export const {
  responsePuzzles, deletePuzzle,
} = adminSlice.actions

export default adminSlice.reducer
