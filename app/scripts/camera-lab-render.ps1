param(
  [Parameter(Mandatory = $true)][string]$OutPath,
  [Parameter(Mandatory = $true)][string]$LinesJson,
  [string]$Effect = "limpa"
)

Add-Type -AssemblyName System.Drawing

$lines = $LinesJson | ConvertFrom-Json
$width = 1200
$height = 1600
$bmp = New-Object System.Drawing.Bitmap $width, $height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.Clear([System.Drawing.Color]::FromArgb(244, 241, 234))

if ($Effect -eq "girada") {
  $g.TranslateTransform($width / 2, $height / 2)
  $g.RotateTransform(4)
  $g.TranslateTransform(-$width / 2, -$height / 2)
}

$paper = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
$ink = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(29, 29, 29))
$head = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(22, 63, 59))
$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(31, 79, 74), 6)
$g.FillRectangle($paper, 70, 70, $width - 140, $height - 140)
$g.DrawRectangle($pen, 70, 70, $width - 140, $height - 140)

$titleFont = New-Object System.Drawing.Font "Arial", 22, ([System.Drawing.FontStyle]::Bold)
$bodyFont = New-Object System.Drawing.Font "Arial", 26, ([System.Drawing.FontStyle]::Bold)
$g.DrawString([string]$lines[0], $titleFont, $head, 110, 120)

$y = 200
for ($i = 1; $i -lt $lines.Count; $i++) {
  $rect = New-Object System.Drawing.RectangleF 110, $y, ($width - 220), 120
  $g.DrawString([string]$lines[$i], $bodyFont, $ink, $rect)
  $y += 110
}

$g.ResetTransform()

if ($Effect -eq "escura") {
  $shade = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(70, 20, 24, 28))
  $g.FillRectangle($shade, 0, 0, $width, $height)
  $shade.Dispose()
}

if ($Effect -eq "suave") {
  $small = New-Object System.Drawing.Bitmap ([int]($width / 2)), ([int]($height / 2))
  $sg = [System.Drawing.Graphics]::FromImage($small)
  $sg.DrawImage($bmp, 0, 0, $small.Width, $small.Height)
  $g.Clear([System.Drawing.Color]::White)
  $g.DrawImage($small, 0, 0, $width, $height)
  $sg.Dispose()
  $small.Dispose()
}

if ($Effect -eq "recorte") {
  $copy = $bmp.Clone()
  $g.Clear([System.Drawing.Color]::FromArgb(217, 211, 199))
  $src = New-Object System.Drawing.Rectangle 0, 0, $width, ([int]($height * 0.62))
  $dst = New-Object System.Drawing.Rectangle 40, 80, ($width - 80), ([int]($height * 0.62))
  $g.DrawImage($copy, $dst, $src, [System.Drawing.GraphicsUnit]::Pixel)
  $copy.Dispose()
}

$dir = Split-Path -Parent $OutPath
if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
$bmp.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)

$titleFont.Dispose(); $bodyFont.Dispose(); $paper.Dispose(); $ink.Dispose(); $head.Dispose(); $pen.Dispose(); $g.Dispose(); $bmp.Dispose()
