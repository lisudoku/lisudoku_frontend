import { useEffect, useState } from 'react'
import { Dialog, DialogBody, DialogFooter, DialogHeader } from 'src/design_system/Dialog'
import Button from 'src/design_system/Button'
import Input from 'src/design_system/Input'
import Typography from 'src/design_system/Typography'
import { requestParseSudokuImage, warmupVisionApi } from 'src/utils/apiService/vision'
import { sendHbAlert } from '../HoneybadgerProvider'
import type { SudokuConstraints } from 'lisudoku-solver'

interface ImportImageModalProps {
  open: boolean
  onClose: () => void
  onSuccess: (constraints: SudokuConstraints) => void
  isAdmin: boolean
}

const ImportImageModal = ({ open, onClose, onSuccess }: ImportImageModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string>()

  useEffect(() => {
    if (open) {
      warmupVisionApi()
    } else {
      setError(undefined)
      setIsSubmitting(false)
    }
  }, [open])

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    if (formData.get('file_url') === '') {
      formData.delete('file_url')
    }
    const file = formData.get('file_content') as File
    if (file.size === 0) {
      formData.delete('file_content')
    }

    if (!formData.has('file_url') && !formData.has('file_content')) {
      setError('Please provide the image')
      return
    }

    setIsSubmitting(true)
    setError(undefined)

    try {
      const response = await requestParseSudokuImage(formData)
      const body = response.data

      // if (!isAdmin) {
      //   const requestParams = new URLSearchParams(
      //     formData as unknown as Record<string, string>,
      //   ).toString();
      //   sendHbAlert({
      //     name: 'Attempted import puzzle from image',
      //     context: {
      //       request: requestParams,
      //       response: body,
      //     },
      //   })
      // }

      if (response.status !== 200 || body.error !== undefined) {
        const errorMessage = body.error ?? 'Something went wrong while processing the image. Please try again.'
        setError(errorMessage)
        return
      }

      const constraints = body.constraints
      onSuccess(constraints)
    } catch (error) {
      setError('Something went wrong while processing the image. Please try again.')
      sendHbAlert(error instanceof Error ? error : String(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      handler={onClose}
      size="md"
      className="bg-tertiary text-primary"
    >
      <form onSubmit={onSubmit}>
        <DialogHeader className="text-primary">Import puzzle from image</DialogHeader>
        <DialogBody className="text-primary flex flex-col gap-3">
          <Typography variant="paragraph" className="mb-3">
            Upload a Classic or Kropki Sudoku screenshot or paste its image URL.
          </Typography>
          <Input type="file" name="file_content" label="Image file" color="white" />
          <div className="w-full flex justify-center">
            - or -
          </div>
          <Input name="file_url" label="Image URL" color="white" />
          <input type="hidden" name="check_kropki" value="true" />

          {error !== undefined && (
            <div>
              <Typography variant="paragraph" color="red">
                Error: {error}
              </Typography>
              <Typography variant="paragraph" color="red">
                Keep in mind that Classic or Kropki Sudoku screenshots are expected.
              </Typography>
            </div>
          )}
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
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Importing...' : 'Import'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}

export default ImportImageModal
