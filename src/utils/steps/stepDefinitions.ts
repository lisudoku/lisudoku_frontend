import type { Area, CellPosition, SolutionStep, TechniqueKind } from 'lisudoku-solver'
import { isEqual, uniqWith } from 'es-toolkit/compat'
import { CustomGraphicsItem } from 'src/components/Puzzle/SudokuGridGraphics/CustomGraphics/CustomGraphics'
import { HintLevel } from 'src/reducers/puzzle'
import { areaDisplay, cellDisplay, getAreaCells } from '../sudoku'
import { areaToCustomGraphicsItem, buildCornerMarkGraphicsItem, cellToCustomGraphicsItem } from 'src/components/Puzzle/SudokuGridGraphics/CustomGraphics/utils'
import { computeInvalidStateReason } from './helpers'
import { pluralize } from '../misc'
import type { ResolvedSudokuConstraints } from 'src/types/sudoku'

interface StepDefinitionBaseContext {
  step: SolutionStep
  constraints: ResolvedSudokuConstraints
  cellDisplays: string[]
  cellsDisplay: string
  affectedCellsDisplay: string
  valuesDisplay: string
  pairwiseEliminationsDisplay: string
}

interface StepDefinitionHighlightsContext extends StepDefinitionBaseContext {}

interface StepDefinitionDescriptionContext extends StepDefinitionBaseContext {
  hintLevel: HintLevel
}

type StepExplainer = (ctx: StepDefinitionDescriptionContext) => string
type StepHighlighter = (context: StepDefinitionHighlightsContext) => CustomGraphicsItem[]

interface StepDefinition {
  description: StepExplainer
  highlights: StepHighlighter
}

const getUniqueAreasCells = (areas: Area[], constraints: ResolvedSudokuConstraints): CellPosition[] => (
  uniqWith(areas.flatMap((area) => getAreaCells(area, constraints)), isEqual)
)

const hiddenSingleHighlighter: StepHighlighter = ({ step: { areas, cells } }) => (
  [
    areaToCustomGraphicsItem(areas[0]),
    ...cells.slice(1).map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
    cellToCustomGraphicsItem(cells[0]),
  ]
)

const defaultHighlighter: StepHighlighter = ({ step: { areas, affectedCells } }) => [
  areaToCustomGraphicsItem(areas[0]),
  cellToCustomGraphicsItem(affectedCells[0]),
]

const gridStepExplainer: StepExplainer = ({ step: { cells }, hintLevel, valuesDisplay }) => (
  ` on cell ${cellDisplay(cells[0])}${hintLevel === HintLevel.Full ? ` (${valuesDisplay})` : ''}`
)

const hiddenSetsExplainer: StepExplainer = ({ step: { areas }, constraints, valuesDisplay, cellsDisplay }) => (
  ` in ${areaDisplay(areas[0], constraints)} on cells ${cellsDisplay} to only keep ${valuesDisplay}`
)

const defaultExplainer: StepExplainer = ({ step: { areas, cells }, constraints, cellsDisplay, valuesDisplay, affectedCellsDisplay }) => {
  // Some techniques don't have areas
  const areaMessage = areas.length > 0 ? ` in ${areaDisplay(areas[0], constraints)}` : ''

  // Some techniques don't have cells (e.g. killer cage, kropki chains)
  const cellsMessage = cells.length > 0 ? ` on ${pluralize(cells.length, 'cell')} ${cellsDisplay}` : ''

  return `${areaMessage}${cellsMessage} to remove ${valuesDisplay} from ${affectedCellsDisplay}`
}

const nonConsecutiveOriginalValue = (values: number[], gridSize: number): number => {
  if (values.length === 2) {
    return (values[0] + values[1]) / 2
  }
  if (values[0] === 2) {
    return 1
  }
  // values[0] === gridSize - 1
  return gridSize
}

const stepDefinitions: Record<TechniqueKind, StepDefinition> = {
  // 0100000000100000
  HiddenSingle: {
    description: ({ step: { areas, cells }, constraints, hintLevel, valuesDisplay }) => (
    ` in ${areaDisplay(areas[0], constraints)} on cell ${cellDisplay(cells[0])}${hintLevel === HintLevel.Full ? ` (${valuesDisplay})` : ''}`
    ),
    highlights: hiddenSingleHighlighter,
  },
  // no candidates, single: 2100300000000000
  // with candidates, also pairs: N4IgpgbmB2DCYBsEGcQC4DaoDGB7B6AjADQgBOuA7ugAwC%2BxO%2B6AzKRdWvYyHgWiXJV0AJgZN%2BbIZzEBdUgDMAlgA8wAEwByAVwC2AIzBlUmUAAdcyJQBcluaOgnoArO2FpnDEBACGCbWCi4iAWVrb2jrzMaCJunNzefgEuwaE2dg5oTlxxKaS%2B%2FoFoACyplukRWVH8NLloLF4FyTFlYRmRfC51DflJRaU8aeGZ2bXStI19RK0VI9Vd41yThawzwx3RrouEy8078iAA5mRK6gDKSgBeRQBspLjq6vBIJljzJd3BnTF1njzfxV%2BX2isUWDVkdCAA%3D
  NakedSingle: {
    description: gridStepExplainer,
    highlights: ({ step: { cells, areas }, constraints }) => [
      cellToCustomGraphicsItem(cells[0]),
      // With candidates we get 0 areas, without candidates we get all necessary areas
      // ...(areas.length > 0 ? areas.map(area => areaToCustomGraphicsItem(area)) : []),
      ...getUniqueAreasCells(areas, constraints).map(cell => cellToCustomGraphicsItem(cell, 'area')),
    ],
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wAYAaETUgdw4BfbgDcAhiyQx8AZkEBdbgHNMEOAGUIAL2l4ALN0oALLCnL4CREMzZ4uPfkM5NW%2BAIzdeAuwvmCgA%3D
  ThermoNakedSingle: {
    description: gridStepExplainer,
    highlights: hiddenSingleHighlighter,
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wEYAaETUgd3wAGAL7cAbgEMWSGB2EBdbgHNMEOAGUIAL1l4ALN2JSItOLxQxchIiGZs8XHvyGimrfACZuvAQ4XzhIA%3D%3D%3D
  PalindromeValue: {
    description: gridStepExplainer,
    highlights: hiddenSingleHighlighter,
  },
  CandidateInitialization: {
    description: () => ' for all cells',
    highlights: () => [],
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wAYAaETUgdw4BfbgDcAhiyQx8ARkEBdbgHNMEOAGUIAL2l4ALNwDWvYoYgARUpVyEmMFixkMQzNngBM3XgI%2FCX9lndnV3xPHn58AGY%2FOCsAFQBPYl0QAGE6bBhGJGoRaQUjEzMEGCUxXN1KTClBIA
  KropkiPairCandidateUpdate: {
    description: defaultExplainer,
    highlights: defaultHighlighter,
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wAYAaETUgd3wBGAL7cAbgEMWSGPgBMwgLrcA5pghwAyhABesvABZulABZYU5fASIhmbPFx78hopqyHdeAh0sXCgA%3D
  ThermoCandidateUpdate: {
    description: defaultExplainer,
    highlights: defaultHighlighter,
  },
  // N4Ig5gTglgJgylAXgUxALgCwBoQGsoA2ByEAwgIZjIDO6A2qBMmFAPYB29oAxqwegAYcEVgHdBAXyw8%2B6AIzCxk6SF780AJkXi0AiQF0c1AK4BbdADYDEoA%3D
  KillerCandidateUpdate: {
    description: defaultExplainer,
    highlights: defaultHighlighter,
  },
  // N4IghgThD2DuDOIBcBtUkawMIFMA2eiqoAxtHsgEwA0ImyAjAL7WnmO31IAMTAurRIBLCCTw5cBImhBkKSBpzhV%2B%2FWgHMIQgCYBlIQC8cyACxMgA
  ArrowCandidateUpdate: {
    description: defaultExplainer,
    highlights: defaultHighlighter,
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wAYAaETUgdw4BfbgDcAhiyQx8ARkEBdbgHNMEOAGUIAL2l4ALN0wxaaMbVyEiIZmzxce%2FIZyatZhx3YXzBQA%3D
  RenbanCandidateUpdate: {
    description: defaultExplainer,
    highlights: defaultHighlighter,
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wEYAaETUgd3wAmAL7cAbgEMWSGB2EBdbgHNMEOAGUIAL1l4ALN2JSItOLxQxchIiGZs8XHv3wAGUU1ZDuvAQ4XzhIA%3D%3D%3D
  PalindromeCandidateUpdate: {
    description: defaultExplainer,
    highlights: defaultHighlighter,
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wCYAaETUgd3wBGAL7cAbgEMWSGPgAsokuSo16eJqw7deAvO1EhJ02XgBsikGQrU6DEMzZ7t%2FfAGYDRmfgAcFqytt1e00nHhc8BXEpLzx3TiVrVTsHLTDdAFYPaJMAdj9lGzUNRy40%2FHMo43xM%2BMsCpKCU0J18PMqYgE5hAF1uAHNMCDgAZQgALxMO7lo6AGE6bBhGJGoxE0pMGWEgA%3D%3D%3D
  NonConsecutiveCandidateUpdate: {
    description: ({ step: { values }, valuesDisplay, affectedCellsDisplay, cellsDisplay }) => (
      ` to remove ${pluralize(values.length, 'value')} ${valuesDisplay} from ${affectedCellsDisplay} because it ` +
      `would eliminate all candidates from cell ${cellsDisplay}`
    ),
    highlights: ({ step: { cells, affectedCells, values } }) => [
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // N4IghgThD2DuDOIBcBtUkawMIFMA2eiqoAxtHsgBwA0ImVAvtaecgOy31KVMsVIA2TnEYBdWiQCWEEnhy4CRNCDL8OdEUjYNRO2gDNJADxwATAHIBXALYAjHBCWgADtHiSALpOgA7ZH2QABmFYIKYQADcwPEscZABGXhBXdy9ffxVWJGCNUKRE2iiYuKQAFiSUz28%2FJADskOQAJnCi2OQAVgq3KvTazP4crgBmFui2wS7U6ozVIIay0eL2SZ6ausHNTsKxkp5mZO60tf653OQBRfGAThWjmaz1LgvtpaQtl0PpvtnueefInbnPQgADmEEkpgAypIAF4lG5AA
  ArrowAdvancedCandidateUpdate: {
    // TODO: "because it would eliminate all candidates from ${cells}"
    description: defaultExplainer,
    highlights: defaultHighlighter,
  },
  // N4Ig5gTglgJgylAXgUxALgGwBoQGsoA2ByEAwgIZjIDO6A2qBMmFAPYB29oAxqwegAYcEVgHdBAXyw8%2B6AIzCxk6SF780QkCPFo5EgLo5qAVwC28gExTGzNpzQNVs3Yp16Va9BdfyDRs%2BgArAYSQA%3D%3D%3D
  Killer45: {
    description: ({ step: { areas, values, affectedCells, candidates }, constraints, valuesDisplay, affectedCellsDisplay }) => {
      const cell = affectedCells[0]
      const remainingCandidates = candidates?.[cell.row][cell.col].filter((value) => !values.includes(value))
      const verb = remainingCandidates && remainingCandidates.length === 1 ? `only keep ${remainingCandidates[0]} in` : `remove ${valuesDisplay} from`
      return ` in ${areaDisplay(areas[0], constraints)} to ${verb} ${affectedCellsDisplay}`
    },
    highlights: ({ step: { areas, affectedCells } }) => [
      areaToCustomGraphicsItem(areas[0]),
      cellToCustomGraphicsItem(affectedCells[0]),
    ],
  },
  // N4Ig5gTglgJgylAXgUxALgCwBoQGsID2ADrlACIEAuAzugNqgDGyANiwIzpMEvoAMOQgHd%2BAXxzM2AJi4hGPdO0EERaPuJAwqAFQCeRVGhAUArgCMWqcU1YdZ83miUhhYibZlpujqctXqcLUo9A3RjAnNLEFEAXVEgA%3D
  KropkiChainCandidateUpdate: {
    description: defaultExplainer,
    highlights: ({ step: { areas, affectedCells }, constraints }) => [
      // TODO: somehow highlight the container region areas[0]?
      ...getUniqueAreasCells(areas.slice(1), constraints).map(cell => cellToCustomGraphicsItem(cell, 'area')),
      cellToCustomGraphicsItem(affectedCells[0]),
    ],
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wFYAaETUgd3wBGAL7cAbgEMWSGPgDMokuSo16eJq3wA2brwF4R4qTPwAWRSDIVqdBiGZs8Adl38hokJOmy87C1ZVbdXtNPAAOV31DT2MfLX9lGzUNRwAGSI4PLxM8AE4E61U7B3x0njc8eKNvfDCCwOSQtIznLNj8J3qk4tCucv066pzDJUKglO0WwZia3y6i4JLnKbbZ%2BIBdbgBzTAg4AGUIAC8fXO4Aa15ic4gAEVJKXEImGBYWQR7m%2FvduRleWABMn1KLQBHjgDwAKgBPYg%2BEAAYTo2BgjCQ1DEsgsfzeH0WoTKenwYN%2B%2FyB%2BK%2BRLwCm4EMoMLh%2BERyNR6IgmJAwnWwiAA
  // TODO: show which cell will become invalid when we have that data
  KropkiAdvancedCandidateUpdate: {
    description: ({ step: { areas }, constraints, valuesDisplay, affectedCellsDisplay }) => (
      ` in ${areas.length === 1 ? areaDisplay(areas[0], constraints) : 'a chain of kropki pairs'} to ` +
        `remove ${valuesDisplay} from ${affectedCellsDisplay} because ` +
        `its combinations eliminate all candidates from a cell`
    ),
    highlights: ({ step: { areas, affectedCells }, constraints }) => [
      ...getUniqueAreasCells(areas, constraints).map(cell => cellToCustomGraphicsItem(cell, 'area')),
      cellToCustomGraphicsItem(affectedCells[0]),
    ],
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wAYAaETUgd3wAWAL7cAbgEMWSGPgCMwgLrcA5pghwAyhABesvADZulUsQBCpSiZT5KmGcKA%3D%3D
  // TODO: can be improved to show the other row's digits
  TopBottomCandidateUpdate: {
    description: ({ step: { areas, values, affectedCells }, constraints, valuesDisplay, affectedCellsDisplay }) => {
      const ascending = (areas[0] as any).Row + 1 === values[0]
      const otherValue = (ascending === ((areas[0] as any).Row < (areas[1] as any).Row)) ? values[0] + 1 : values[0] - 1
      return ` in ${areaDisplay(areas[0], constraints)} to remove ${valuesDisplay} from ${affectedCellsDisplay} because ` +
        `${affectedCells.length !== 1 ? 'they' : 'it'} can't be linked with digit ${otherValue} ` +
        `on ${areaDisplay(areas[1], constraints)}`
    },
    highlights: ({ step: { areas, affectedCells }, constraints }) => [
      ...getUniqueAreasCells(areas, constraints).map(cell => cellToCustomGraphicsItem(cell, 'area')),
      cellToCustomGraphicsItem(affectedCells[0]),
    ],
  },
  // 2 adjacent cells
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wA4AaETUgd3wAGAL7cAbgEMWSGPgDMokuSo16eJq3wBGbrwF4ArKJCTpsvAs5KK1OgxDM2eAEy7%2BHY6ZnzhAXW4A5pgQcADKEABe5gCc3LR0AMJ02DCMSNRi5pSYMsJAA
  // 2 separate cells (9)
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wA4AaETUgd3wBGAL7cAbgEMWSGPgCcokuSo16eJqyHdeAvAFZRISdNl4FnJRWp0GIZmzwAmbfw6HjM%2BcIC63AOaYEHAAyhAAXqZy3LR0AMJ02DCMSNRippSYMsJAA
  // 2 separate cells (1)
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wA4AaETUgd3wBGAL7cAbgEMWSGENElyVGvTxNWQ7rwF4ArKJCTpsvCM4KK1OgxDM2eAEyb%2BHfYZlyAutwDmmCHABlCAAvYwBOblo6AGE6bBhGJGoxY0pMGWEgA%3D%3D%3D
  NonConsecutiveCommonPeerElimination: {
    description: ({ step: { areas, values }, constraints, valuesDisplay, affectedCellsDisplay, cellsDisplay }) => {
      const originalValue = nonConsecutiveOriginalValue(values, constraints.gridSize)
      return (
        ` to remove ${pluralize(values.length, 'value')} ${valuesDisplay} from ${affectedCellsDisplay} because it ` +
        `would eliminate ${originalValue} as a candidate from ${areaDisplay(areas[0], constraints)} (cells ${cellsDisplay})`
      )
    },
    highlights: ({ step: { areas, cells, affectedCells, values }, constraints }) => {
      const originalValue = nonConsecutiveOriginalValue(values, constraints.gridSize)
      return [
        ...getUniqueAreasCells(areas, constraints).map(cell => cellToCustomGraphicsItem(cell, 'area')),
        ...(isEqual(cells, affectedCells) ? [] : cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red'))),
        ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
        ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, [originalValue], 'red')),
      ]
    },
  },
  // 400000123000000000000000000000000000
  LockedCandidatePair: {
    description: defaultExplainer,
    highlights: ({ step: { areas, cells, affectedCells, values }, constraints }) => [
      ...getUniqueAreasCells(areas, constraints).map(cell => cellToCustomGraphicsItem(cell, 'area')),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // N4IghgdgLglg0hGBzAFlEAuKAnArgUwBoQAzGAD3wBMA5XAWwCN9sBnTAbVAAcB7VmLF4RMoAMa8ANpgAMxbLwDusgL7EAbmEkFMAVjU9%2BgmMNEgJ0jAEZ5S1Rq06MANgMg%2BAoSIzipmAEy2yhgyaiCa2viYAOxuHsamPuZ%2BIUGYVmERTgAccUZeZhayaRj%2BmY5RGACceZ4m3r6WAMwlTeWRmG2EhnWJjcUgCsEALO1Oo93u%2BfWFKcMloQ4dGKMAusRI2DBUAMowAF6VNUA%3D
  NakedPair: {
    description: defaultExplainer,
    highlights: ({ step: { areas, cells, affectedCells, values } }) => [
      areaToCustomGraphicsItem(areas[0]),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // 000120000000001000002000000000000000
  HiddenPair: {
    description: hiddenSetsExplainer,
    highlights: ({ step: { areas, cells } }) => [
      areaToCustomGraphicsItem(areas[0]),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell)),
    ],
  },
  // N4IghgdgLglg0jCBzEAuKAnArgUwDQgBmMAHjgCYByWAtgEY4YDOaA2qAA4D2TMsXENKADGXADZoAjAQxcA7mgAMAXwIA3MGNxTVnHnxgChIURNQAmGfKWqQGrTjTndIbr36DUI8U6sLUkrb22qgAzMoAugRIGDDkAMowAF6OqABsykA
  CommonPeerElimination: {
    description: ({ step: { areas }, constraints, valuesDisplay, affectedCellsDisplay, cellsDisplay }) => (
    ` to remove value ${valuesDisplay} from ${affectedCellsDisplay} because it ` +
      `would eliminate it as a candidate from ${areaDisplay(areas[0], constraints)} (cells ${cellsDisplay})`
    ),
    highlights: ({ step: { areas, cells, affectedCells } }) => [
      areaToCustomGraphicsItem(areas[0]),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
    ],
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wCYAaETUgd3wAWAL7cAbgEMWSGPgDsokuSo16eJqw7deAvAFZRISdNn7FIMhWp0GIZmzyDt%2FfAfFSZHc5ZU31dzX1nXTcjD1MAZm9lazUNBwA2YKFDY088dmEAXW4Ac0wIOABlCAAvUwBObgBrXmJqiAARUkpcQiYYFhYARlt7fAAGZLwo7kZOlnY%2BwO7h0ZA4FoAVAE9iUxAAYTpsGEYkajFZc3Gu3v9%2BvCGeFxHDU8nph2udFO5FylX1%2FC2dvYOIEcQNlhEA%3D%3D%3D
  KropkiCommonPeerElimination: {
    description: ({ step: { values }, pairwiseEliminationsDisplay }) => (
      ` to remove ${pluralize(values.length, 'value')} ${pairwiseEliminationsDisplay} because all chain combinations in a kropki dot chain would eliminate them`
    ),
    highlights: ({ step: { areas, affectedCells }, constraints }) => [
      ...getUniqueAreasCells(areas, constraints).map(cell => cellToCustomGraphicsItem(cell, 'area')),
      ...uniqWith(affectedCells, isEqual).map((cell) => cellToCustomGraphicsItem(cell)),
    ],
  },
  // N4IghgThD2DuDOIBcBtUkawMIFMA2eiqoAxtHsgBwA0ImyATAL7WnnIDst9SzrIZCkgBs3OIyYBdWiQCWEEnhy4CRNAPZIudcUgCMUqbQBmsgB44AJgDkArgFsARjghrQAB2jxZAF1nQAO2Q2IQBWMVhkAAYWEAA3MDxbHGQDfk9vP0DgjTCI1NiEpJSkAE4WDy9ffyCkENT8pFDCxOSC9Kqs2vqkKMbhFuKC6RAAcwhZSwBlWQAvEvKgA%3D%3D
  ArrowCommonPeerElimination: {
    description: ({ step: { areas, values }, constraints, pairwiseEliminationsDisplay }) => (
      ` to remove ${pluralize(values.length, 'value')} ${pairwiseEliminationsDisplay} because all arrow combinations in ${areaDisplay(areas[0], constraints)} would eliminate them`
    ),
    highlights: ({ step: { areas, affectedCells } }) => [
      areaToCustomGraphicsItem(areas[0]),
      ...uniqWith(affectedCells, isEqual).map((cell) => cellToCustomGraphicsItem(cell)),
    ],
  },
  // 123000000000000000000000000000000000
  LockedCandidateTriple: {
    description: defaultExplainer,
    highlights: ({ step: { areas, cells, affectedCells, values }, constraints }) => [
      ...getUniqueAreasCells(areas, constraints).map(cell => cellToCustomGraphicsItem(cell, 'area')),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map((cell) => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // 000000000000569000009870000003000000004100000005400000006000000007020000008040000
  NakedTriple: {
    description: defaultExplainer,
    highlights: ({ step: { areas, cells, affectedCells, values } }) => [
      areaToCustomGraphicsItem(areas[0]),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // 000100000000000000000000000010000000020000000030000000001000000002000000003000000
  HiddenTriple: {
    description: hiddenSetsExplainer,
    highlights: ({ step: { areas, cells } }) => [
      areaToCustomGraphicsItem(areas[0]),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell)),
    ],
  },
  // 000000000304567890000020000000000000000000000000002000405678910000000000000000000
  XWing: {
    description: ({ step: { areas }, constraints, cellsDisplay, valuesDisplay, affectedCellsDisplay }) => {
      const areaDisplays = areas.map(area => areaDisplay(area, constraints))
      return ` on cells ${cellsDisplay} (${areaDisplays[0]} and ${areaDisplays[1]}) ` +
        `to remove ${valuesDisplay} from ${affectedCellsDisplay} (${areaDisplays[2]} and ${areaDisplays[3]})`
    },
    highlights: ({ step: { areas, cells, affectedCells, values } }) => [
      ...areas.map(area => areaToCustomGraphicsItem(area)),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // 401000968070198432800600517002010694140026873000000125004200351050001006010003009
  XYWing: {
    description: ({ step: { values }, cellsDisplay, affectedCellsDisplay }) => (
      ` on cells ${cellsDisplay} to remove ${values[2]} from ${affectedCellsDisplay}`
    ),
    highlights: ({ step: { cells, affectedCells, values } }) => [
      cellToCustomGraphicsItem(cells[0], 'yellow'),
      ...cells.slice(1).map(cell => cellToCustomGraphicsItem(cell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.slice(1).map(cell => buildCornerMarkGraphicsItem(cell, [values[2]], 'red')),
    ],
  },
  // 120734056345000000076000000200000000400000000500000000000000009600000000000008000
  TurbotFish: {
    description: ({ cellDisplays, valuesDisplay, affectedCellsDisplay }) => (
      ` on strong links ${cellDisplays[0]}-${cellDisplays[1]} and ` +
        `${cellDisplays[2]}-${cellDisplays[3]}. Because ${cellDisplays[0]} and ${cellDisplays[2]} ` +
        `see each other, at least one of ${cellDisplays[1]} and ${cellDisplays[3]} will be ${valuesDisplay}, so remove ` +
        `${valuesDisplay} from cells ${affectedCellsDisplay}.`
    ),
    highlights: ({ step: { areas, cells, affectedCells, values } }) => [
      ...areas.map(area => areaToCustomGraphicsItem(area)),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // 000000008020000700000100000001000300000000400000000500000000000000000800000000900
  EmptyRectangle: {
    description: ({ step: { areas }, constraints, cellDisplays, valuesDisplay, affectedCellsDisplay }) => (
      ` in ${areaDisplay(areas[0], constraints)} that sees strong link ` +
        `${cellDisplays[0]}-${cellDisplays[1]} to remove ${valuesDisplay} from ${affectedCellsDisplay}`
    ),
    highlights: ({ step: { areas, cells, affectedCells, values } }) => [
      ...areas.slice(1).map(area => areaToCustomGraphicsItem(area)),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wAYAaETUgd3wBGAL7cAbgEMWSGPgDMokuSo16eJq3wAWbrwF4R4qTPwAmRSDIVqdBiGZs8AVl38hokJOmyDwgLrcAOaYEHAAyhAAXj4AbNyUABZYKOT4BET2mnhyrvrmnBqOprnuBZmOOTxueOz%2BfsJAA
  AdhocNakedSet: {
    description: defaultExplainer,
    highlights: ({ step: { areas, cells, affectedCells, values } }) => [
      ...areas.map(area => areaToCustomGraphicsItem(area)),
      ...cells.map(otherCell => cellToCustomGraphicsItem(otherCell, 'red')),
      ...affectedCells.map(cell => cellToCustomGraphicsItem(cell)),
      ...cells.map(otherCell => buildCornerMarkGraphicsItem(otherCell, values, 'red')),
    ],
  },
  // N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wAYAaETUgd3wBGAL7cAbgEMWSGPgDMokuSo16eJq3wAWbrwF4R4qTPwAmRSDIVqdBiGZs8AVl38hokJOmyDwgLrcAOaYEHAAyhAAXj4AbNyUABZYKOT4BET2mnhyrvrmnBqOprnuBZmOOTxueOz%2BfsJAA
  // TODO: can be improved
  NishioForcingChain: {
    description: ({ step, constraints, valuesDisplay, affectedCellsDisplay }) => (
      ` Remove ${valuesDisplay} from cell ${affectedCellsDisplay} because then ${computeInvalidStateReason(step.invalidStateReason!, constraints)}`
    ),
    highlights: ({ step: { invalidStateReason, affectedCells } }) => [
      ...(invalidStateReason ? [areaToCustomGraphicsItem(invalidStateReason.area, 'red')] : []),
      cellToCustomGraphicsItem(affectedCells[0]),
    ],
  },
}

const expandContext = (step: SolutionStep, constraints: ResolvedSudokuConstraints): StepDefinitionBaseContext => ({
  step,
  constraints,
  get cellDisplays() {
    return step.cells.map(cell => cellDisplay(cell))
  },
  get cellsDisplay() {
    return step.cells.map(cell => cellDisplay(cell)).join(', ')
  },
  get affectedCellsDisplay() {
    return step.affectedCells.map(cell => cellDisplay(cell)).join(', ')
  },
  get valuesDisplay() {
    return [...step.values].sort().join(', ')
  },
  get pairwiseEliminationsDisplay() {
    if (step.values.every(value => value === step.values[0])) {
      return `${step.values[0]} from ${this.affectedCellsDisplay}`
    }
    return step.affectedCells.map((cell, index) => `${cellDisplay(cell)}→${step.values[index]}`).join(', ')
  },
})

export const computeStepDescription = (step: SolutionStep, constraints: ResolvedSudokuConstraints, hintLevel: HintLevel) => (
  stepDefinitions[step.techniqueKind].description({
    hintLevel,
    ...expandContext(step, constraints),
  })
)

export const computeStepHighlights = (step: SolutionStep, constraints: ResolvedSudokuConstraints) => (
  stepDefinitions[step.techniqueKind].highlights(expandContext(step, constraints))
)
