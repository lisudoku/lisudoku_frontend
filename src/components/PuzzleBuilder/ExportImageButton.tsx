import { type RefObject, useCallback, useState } from 'react'
import Button from 'src/design_system/Button'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUpload } from '@fortawesome/free-solid-svg-icons'

interface ExportImageButtonProps {
  onClick: () => void
  gridWrapperRef: RefObject<HTMLDivElement>
}

const downloadImage = (image: string, { name = 'puzzle', extension = 'png' } = {}) => {
  const a = document.createElement('a')
  a.href = image
  a.download = `${name}.${extension}`
  a.click()
}

export const ExportImageButton = ({ onClick, gridWrapperRef }: ExportImageButtonProps) => {
  const [isLoading, setIsLoading] = useState(false)

  const handleClick = useCallback(async () => {
    setIsLoading(true)

    onClick()

    const html2canvas = (await import('html2canvas')).default

    // Use the timeout to wait for the dispatch
    setTimeout(async () => {
      if (gridWrapperRef.current) {
        // Temporarily clone the grid wrapper, add padding, and render it off-screen
        const clone = gridWrapperRef.current.cloneNode(true) as HTMLElement
        clone.style.padding = '10px'
        clone.style.position = 'fixed'
        clone.style.left = '-99999px'
        clone.style.top = '0'
        document.body.appendChild(clone)

        // Convert the DOM node into a canvas and download the image
        try {
          const canvas = await html2canvas(clone)
          const imageData = canvas.toDataURL('image/png', 1.0)
          downloadImage(imageData)
        } finally {
          clone.remove()
        }
      }
    }, 1)

    setIsLoading(false)
  }, [onClick])

  return (
    <Button
      className="w-1/2"
      variant="outlined"
      onClick={handleClick}
      disabled={isLoading}
      aria-label="Export the current Sudoku puzzle to an image"
    >
      <FontAwesomeIcon icon={faUpload} />{' '}
      {isLoading ? 'Exporting...' : 'Export image'}
    </Button>
  )
}
