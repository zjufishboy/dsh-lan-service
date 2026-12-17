/** Small QR renderer built on the MIT-licensed qrcode-generator matrix encoder. */
import * as React from 'react'
import qrcode from 'qrcode-generator'

const h = React.createElement
const QUIET_ZONE_MODULES = 4

function buildMatrixPath(value: string): { readonly size: number; readonly path: string } {
  const qr = qrcode(0, 'M')
  qr.addData(value)
  qr.make()
  const size = qr.getModuleCount()
  let path = ''
  for (let row = 0; row < size; row += 1) {
    let column = 0
    while (column < size) {
      if (!qr.isDark(row, column)) {
        column += 1
        continue
      }
      const start = column
      while (column < size && qr.isDark(row, column)) column += 1
      const width = column - start
      path += `M${start + QUIET_ZONE_MODULES},${row + QUIET_ZONE_MODULES}h${width}v1h-${width}z`
    }
  }
  return { size, path }
}

export interface QrCodeProps {
  readonly value: string
  readonly label: string
}

/** Render a crisp, high-contrast QR code that stays scannable in both themes. */
export function QrCode({ value, label }: QrCodeProps): React.ReactElement {
  const matrix = React.useMemo(() => buildMatrixPath(value), [value])
  const viewSize = matrix.size + QUIET_ZONE_MODULES * 2
  return (
    <svg
      className="dsh-lan-qr"
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{label}</title>
      <rect width={viewSize} height={viewSize} fill="#ffffff" />
      <path d={matrix.path} fill="#101317" shapeRendering="crispEdges" />
    </svg>
  )
}
