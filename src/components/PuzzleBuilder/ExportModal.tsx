import { useCallback, useMemo, useState } from 'react'
import { Dialog, DialogBody, DialogFooter, DialogHeader } from 'src/design_system/Dialog'
import Button from 'src/design_system/Button'
import Input from 'src/design_system/Input'
import { Radio } from 'src/design_system/Radio'
import { FORMATS, SudokuDataFormat, transformSudoku } from 'sudoku-formats'
import CopyToClipboard from '../CopyToClipboard'
import { buildLisudokuPuzzleUrl, buildLisudokuSolverUrl } from 'src/utils/import'
import { sendHbAlert } from '../HoneybadgerProvider'
import { isGridString } from 'src/utils/sudoku'
import { detectConstraints } from 'src/constraints/utils'
import type { ResolvedSudokuConstraints } from 'src/types/sudoku'

interface CopiableInputProps {
  url?: string
  onCopy: (url: string) => void
}

const CopiableInput = ({ url, onCopy }: CopiableInputProps) => (
  <>
    {url ? (
      <div className="flex gap-1">
      <Input value={url} label="URL" disabled />
      <CopyToClipboard text={url} onCopy={onCopy} className="border-solid">
        <Button>
          Copy
        </Button>
      </CopyToClipboard>
    </div>
    ) : (
      'error'
    )}
  </>
)

interface ExportModalProps {
  open: boolean
  onClose: () => void
  constraints: ResolvedSudokuConstraints
  isAdminPage: boolean
}

const ExportModal = ({ open, onClose, constraints, isAdminPage }: ExportModalProps) => {
  const [selectedFormat, setSelectedFormat] = useState(SudokuDataFormat.Lisudoku)

  const transformResult = useMemo(() => (
    transformSudoku({ constraints, fromFormat: SudokuDataFormat.Lisudoku, toFormat: selectedFormat })
  ), [constraints, selectedFormat])
  const { url, dataString, error } = transformResult

  if (error !== undefined) {
    sendHbAlert({
      name: 'Puzzle export error',
      context: {
        result: transformResult,
        constraints,
      },
    })
  }

  const onCopy = useCallback((url: string) => {
    if (isAdminPage) {
      return
    }
    sendHbAlert({
      name: 'Puzzle export copy',
      context: {
        url,
        variant: detectConstraints(constraints).variant,
        result: transformResult,
      },
    })
  }, [transformResult, constraints, isAdminPage])
  
  return (
    <Dialog
      open={open}
      handler={onClose}
      size="lg"
      className="bg-tertiary text-primary"
    >
      <DialogHeader className="text-primary">Export puzzle</DialogHeader>
      <DialogBody className="text-primary flex flex-col gap-3">
        <div>
          <label>
            <b>Destination</b>
          </label>
          <div className="flex gap-3">
            {FORMATS.filter(({ format }) => format !== SudokuDataFormat.GridString).map(({ format }) => (
              <Radio
                name="format"
                label={format}
                checked={format === selectedFormat}
                onChange={() => setSelectedFormat(format)}
                key={format}
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label>
            <b>Result</b>
          </label>
          {selectedFormat === SudokuDataFormat.Lisudoku ? (
            <>
              <div>
                <p>Play</p>
                <CopiableInput url={buildLisudokuPuzzleUrl(dataString!)} onCopy={onCopy} />
              </div>
              <div>
                <p>Solver</p>
                <CopiableInput url={buildLisudokuSolverUrl(dataString!)} onCopy={onCopy} />
              </div>
              {isGridString(dataString!) && (
                <div>
                  <p>Grid string</p>
                  <CopiableInput url={dataString} onCopy={onCopy} />
                </div>
              )}
            </>
          ) : (
            <CopiableInput url={url} onCopy={onCopy} />
          )}
        </div>
      </DialogBody>
      <DialogFooter>
        <Button
          variant="text"
          onClick={onClose}
        >
          Close
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

export default ExportModal
