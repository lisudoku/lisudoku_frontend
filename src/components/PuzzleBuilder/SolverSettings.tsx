import { useDispatch, useSelector } from 'src/hooks'
import { resetActiveTechniqueKinds, updateActiveTechniqueKinds, updateSolutionDifficultyHeatmap } from 'src/reducers/userData'
import Alert from 'src/design_system/Alert'
import Switch from 'src/design_system/Switch'
import Typography from 'src/design_system/Typography'
import { TechniqueDisplay } from 'src/utils/constants'
import { ALL_TECHNIQUE_KINDS } from 'src/utils/wasm'

interface SolverSettingsProps {
  open: boolean
  onClose: () => void
}

export const SolverSettings = ({ open, onClose }: SolverSettingsProps) => {
  const dispatch = useDispatch()
  const showSolutionDifficultyHeatmap = useSelector(state => state.userData.settings?.solutionDifficultyHeatmap)
  const activeTechniqueKinds = useSelector(state => state.userData.settings?.activeTechniqueKinds)

  return (
    <Alert
      className="absolute h-full z-20"
      open={open}
      onClose={onClose}
    >
      <Typography variant="h3" className="pb-2 text-primary">
        Solver settings
      </Typography>
      <div className="flex flex-col gap-3">
        <Switch
          label="Show cell difficulty heatmap"
          checked={showSolutionDifficultyHeatmap}
          onChange={(checked: boolean) => dispatch(updateSolutionDifficultyHeatmap(checked))}
        />
        <div>
          <div className="flex gap-2 items-center">
            <Typography variant="h6">Active Techniques</Typography>
            {ALL_TECHNIQUE_KINDS.some(techniqueKind => activeTechniqueKinds?.[techniqueKind] === false) && (
              <button
                type="button"
                className="text-xs cursor-pointer"
                onClick={() => dispatch(resetActiveTechniqueKinds())}
              >
                (<u>Reset</u>)
              </button>
            )}
          </div>
          <div className="flex flex-col">
            {ALL_TECHNIQUE_KINDS.map(techniqueKind => (
              <Switch
                key={techniqueKind}
                label={TechniqueDisplay[techniqueKind]}
                checked={activeTechniqueKinds?.[techniqueKind] ?? true}
                onChange={(checked: boolean) => dispatch(updateActiveTechniqueKinds({ techniqueKind, value: checked }))}
              />
            ))}
          </div>
        </div>
      </div>
    </Alert>
  )
}
