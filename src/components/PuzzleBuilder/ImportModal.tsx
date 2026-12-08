import { useState } from 'react'
import { Dialog, DialogBody, DialogFooter, DialogHeader } from 'src/design_system/Dialog'
import Button from 'src/design_system/Button'
import Input from 'src/design_system/Input'
import Typography from 'src/design_system/Typography'

// Keep in sync with FORMATS from 'sudoku-formats', but it will update very rarely
const SOURCES = ['gridstring', 'lisudoku', 'fpuzzles', 'penpa'].join(', ')

const LISUDOKU_EXAMPLE_1 = 'https://lisudoku.xyz/e?import=N4IgZglgHgpgJgOQK4FsBGMBOBnEAuAbVAAcB7bCAFwlIDt9QBjUgG3wDYAaETUgd3wAmAL7cAbgEMWSGPgDMokuSo16eJqyHdeAvO1EhJ02XgAswgLrcA5pghwAyhABeJgJzdKACywpy%2BAiIQZjY8QW1%2BIUVgzTw5CN0FTg1Q0wT8c2SY0IBWdLwc6JCOfP0LC2EgA%3D'
const LISUDOKU_EXAMPLE_2 = 'https://lisudoku.xyz/p/4pyPjYdnlzJyUvFPVToy'
const FPUZZLES_EXAMPLE = 'https://f-puzzles.com/?load=N4IgzglgXgpiBcBOANCA5gJwgEwQbT2AF9ljSSzKLryBdZQmq8l54+x1kANwEMAbAK5x4ARlRoI3GADsEAFwzCmK1kQ5tVmug216VGrUbWG1ZyjwHCEAJglTZCpTAO7j+nZw/7atIkA='

const GRID_STRING_EXAMPLE = '0003100002000040'

interface ImportModalProps {
  open: boolean
  onClose: () => void
  onConfirm: (url: string) => Promise<void>
}

const ImportModal = ({ open, onClose, onConfirm }: ImportModalProps) => {
  const [input, setInput] = useState('')
  const [isImporting, setIsImporting] = useState(false)

  if (open === false && input.length > 0) {
    setInput('')
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsImporting(true)
    try {
      await onConfirm(input)
    }
    finally {
      setIsImporting(false)
    }
  }

  return (
    <Dialog
      open={open}
      // Prevent closing the import modal if the import method alerts
      handler={isImporting ? (() => {}) : onClose}
      size="md"
      className="bg-tertiary text-primary"
    >
      <form onSubmit={onSubmit}>
        <DialogHeader className="text-primary">Import puzzle</DialogHeader>
        <DialogBody className="text-primary flex flex-col gap-3">
          <Input color="primary" label="Enter puzzle data here" value={input} onChange={setInput} />
          <div>
            <Typography>
              Valid formats: {SOURCES}.
            </Typography>
            <Typography>
              Works with URL shortener (tinyurl) links too.
            </Typography>
            Examples
            <div className="pl-2 flex flex-col gap-y-2">
              <Input color="primary" value={GRID_STRING_EXAMPLE} disabled />
              <Input color="primary" value={LISUDOKU_EXAMPLE_1} disabled />
              <Input color="primary" value={LISUDOKU_EXAMPLE_2} disabled />
              <Input color="primary" value={FPUZZLES_EXAMPLE} disabled />
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            onClick={onClose}
          >
            Close
          </Button>
          <Button
            type="submit"
            variant="filled"
            disabled={isImporting}
          >
            {isImporting ? 'Importing...' : 'Import'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}

export default ImportModal
