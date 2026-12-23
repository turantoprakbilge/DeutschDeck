$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$pngOut = Join-Path $dir 'deutschdeck-256.png'
$icoOut = Join-Path $dir 'deutschdeck.ico'

function New-RoundedRectPath {
    param(
        [float]$X,
        [float]$Y,
        [float]$Width,
        [float]$Height,
        [float]$Radius
    )
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $Radius * 2.0
    if ($d -gt $Width) { $d = $Width }
    if ($d -gt $Height) { $d = $Height }
    $path.AddArc($X, $Y, $d, $d, 180, 90)
    $path.AddArc($X + $Width - $d, $Y, $d, $d, 270, 90)
    $path.AddArc($X + $Width - $d, $Y + $Height - $d, $d, $d, 0, 90)
    $path.AddArc($X, $Y + $Height - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Render-DeutschDeckMaster {
    param([int]$Size = 512)

    $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.Clear([System.Drawing.Color]::Transparent)

    $s = [float]$Size
    $pad = [float]($s * 0.032)
    $bw = [float]($s - $pad * 2.0)
    $radius = [float]($s * 0.175)

    # Outer matte carbon chassis (matches SignalDeck & SchnappDeck hardware deck)
    $chassisPath = New-RoundedRectPath $pad $pad $bw $bw $radius
    $p1 = New-Object System.Drawing.PointF([float]$pad, [float]$pad)
    $p2 = New-Object System.Drawing.PointF([float]($pad + $bw), [float]($pad + $bw))
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $p1,
        $p2,
        [System.Drawing.Color]::FromArgb(255, 32, 30, 27),
        [System.Drawing.Color]::FromArgb(255, 11, 11, 10)
    )
    $cb = New-Object System.Drawing.Drawing2D.ColorBlend
    $cb.Colors = @(
        [System.Drawing.Color]::FromArgb(255, 34, 32, 29),
        [System.Drawing.Color]::FromArgb(255, 20, 20, 18),
        [System.Drawing.Color]::FromArgb(255, 10, 10, 9)
    )
    $cb.Positions = [float[]]@(0.0, 0.55, 1.0)
    $bgBrush.InterpolationColors = $cb
    $g.FillPath($bgBrush, $chassisPath)
    $bgBrush.Dispose()

    # Subtle dot matrix grid inside chassis
    $g.SetClip($chassisPath)
    $dotBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(16, 244, 241, 234))
    $step = [float]($s * 0.094)
    $dotR = [float]($s * 0.006)
    for ($y = [float]($s * 0.09); $y -lt $s * 0.94; $y += $step) {
        for ($x = [float]($s * 0.09); $x -lt $s * 0.94; $x += $step) {
            $g.FillEllipse($dotBrush, [float]($x - $dotR), [float]($y - $dotR), [float]($dotR * 2), [float]($dotR * 2))
        }
    }
    $dotBrush.Dispose()
    $g.ResetClip()

    # Crisp anodized rim border
    $rimGrad = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF([float]0, [float]$pad)),
        (New-Object System.Drawing.PointF([float]0, [float]($pad + $bw))),
        [System.Drawing.Color]::FromArgb(255, 78, 74, 67),
        [System.Drawing.Color]::FromArgb(255, 30, 28, 25)
    )
    $rimPen = New-Object System.Drawing.Pen($rimGrad, [float]($s * 0.016))
    $g.DrawPath($rimPen, $chassisPath)
    $rimPen.Dispose()
    $rimGrad.Dispose()
    $chassisPath.Dispose()

    # Subtle inner hairline frame
    $inPad = [float]($s * 0.094)
    $inW = [float]($s - $inPad * 2.0)
    $inPath = New-RoundedRectPath $inPad $inPad $inW $inW ([float]($s * 0.118))
    $inPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(24, 244, 241, 234), [float]($s * 0.008))
    $g.DrawPath($inPen, $inPath)
    $inPen.Dispose()
    $inPath.Dispose()

    # Top telemetry bar: International Orange (#FF4D1C) signal pill + hairline + status dot
    $orangeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 77, 28))
    $ledPath = New-RoundedRectPath ([float]($s * 0.18)) ([float]($s * 0.188)) ([float]($s * 0.09)) ([float]($s * 0.04)) ([float]($s * 0.008))
    $g.FillPath($orangeBrush, $ledPath)
    $ledPath.Dispose()

    $ruleBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(60, 244, 241, 234))
    $g.FillRectangle($ruleBrush, [float]($s * 0.305), [float]($s * 0.204), [float]($s * 0.46), [float]($s * 0.008))
    $ruleBrush.Dispose()

    $topDotBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(100, 244, 241, 234))
    $tdR = [float]($s * 0.016)
    $g.FillEllipse($topDotBrush, [float]($s * 0.798 - $tdR), [float]($s * 0.208 - $tdR), [float]($tdR * 2), [float]($tdR * 2))
    $topDotBrush.Dispose()

    # Crisp Bold Geometric "B1" typography in warm newsprint bone (#F4F1EA)
    $fontFamily = $null
    foreach ($name in @('Space Grotesk', 'Segoe UI', 'Arial')) {
        try {
            $ff = New-Object System.Drawing.FontFamily($name)
            $fontFamily = $ff
            break
        } catch { }
    }
    $fontSize = [float]($s * 0.425)
    $font = New-Object System.Drawing.Font($fontFamily, $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center

    $boneBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 244, 241, 234))
    $textRect = New-Object System.Drawing.RectangleF([float]($s * 0.06), [float]($s * 0.27), [float]($s * 0.76), [float]($s * 0.44))
    $g.DrawString('B1', $font, $boneBrush, $textRect, $sf)
    $boneBrush.Dispose()
    $font.Dispose()
    $sf.Dispose()

    # Precision International Orange indicator block beside B1
    $blockPath = New-RoundedRectPath ([float]($s * 0.725)) ([float]($s * 0.528)) ([float]($s * 0.095)) ([float]($s * 0.08)) ([float]($s * 0.008))
    $g.FillPath($orangeBrush, $blockPath)
    $blockPath.Dispose()

    # Recessed lower tray with 3 hardware signal stripes (carbon / International Orange / amber)
    $trayX = [float]($s * 0.18)
    $trayY = [float]($s * 0.742)
    $trayW = [float]($s * 0.64)
    $trayH = [float]($s * 0.048)
    $trayPath = New-RoundedRectPath $trayX $trayY $trayW $trayH ([float]($s * 0.008))
    $trayBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 7, 7, 6))
    $g.FillPath($trayBg, $trayPath)
    $trayBg.Dispose()
    $trayPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(28, 244, 241, 234), [float]($s * 0.004))
    $g.DrawPath($trayPen, $trayPath)
    $trayPen.Dispose()
    $trayPath.Dispose()

    $gap = [float]($s * 0.008)
    $padIn = [float]($s * 0.008)
    $segW = [float](($trayW - $padIn * 2 - $gap * 2) / 3.0)
    $segH = [float]($trayH - $padIn * 2)
    $segY = [float]($trayY + $padIn)

    $seg1 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 42, 40, 37))
    $seg3 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 245, 158, 11))
    $g.FillRectangle($seg1, [float]($trayX + $padIn), $segY, $segW, $segH)
    $g.FillRectangle($orangeBrush, [float]($trayX + $padIn + $segW + $gap), $segY, $segW, $segH)
    $g.FillRectangle($seg3, [float]($trayX + $padIn + ($segW + $gap) * 2), $segY, $segW, $segH)
    $seg1.Dispose()
    $seg3.Dispose()
    $orangeBrush.Dispose()

    $g.Dispose()
    return $bmp
}

function Resize-Bitmap {
    param(
        [System.Drawing.Bitmap]$Source,
        [int]$Size
    )
    $dest = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)
    $g.DrawImage($Source, 0, 0, $Size, $Size)
    $g.Dispose()
    return $dest
}

function Write-PngIco {
    param(
        [System.Drawing.Bitmap]$Master,
        [int[]]$Sizes,
        [string]$OutPath
    )
    $frames = @()
    foreach ($sz in $Sizes) {
        $resized = Resize-Bitmap -Source $Master -Size $sz
        $ms = New-Object System.IO.MemoryStream
        $resized.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        $bytes = $ms.ToArray()
        $ms.Dispose()
        $resized.Dispose()
        $frames += @{ Size = $sz; Data = $bytes }
    }

    $fs = [System.IO.File]::Create($OutPath)
    $bw = New-Object System.IO.BinaryWriter($fs)
    $bw.Write([uint16]0)
    $bw.Write([uint16]1)
    $bw.Write([uint16]$frames.Count)

    $offset = 6 + (16 * $frames.Count)
    foreach ($frame in $frames) {
        $dim = if ($frame.Size -ge 256) { [byte]0 } else { [byte]$frame.Size }
        $bw.Write($dim)
        $bw.Write($dim)
        $bw.Write([byte]0)
        $bw.Write([byte]0)
        $bw.Write([uint16]1)
        $bw.Write([uint16]32)
        $bw.Write([uint32]$frame.Data.Length)
        $bw.Write([uint32]$offset)
        $offset += $frame.Data.Length
    }
    foreach ($frame in $frames) {
        $bw.Write($frame.Data)
    }
    $bw.Flush()
    $bw.Dispose()
    $fs.Dispose()
}

$master = Render-DeutschDeckMaster -Size 512
$png256 = Resize-Bitmap -Source $master -Size 256
$png256.Save($pngOut, [System.Drawing.Imaging.ImageFormat]::Png)
$png256.Dispose()

Write-PngIco -Master $master -Sizes @(16, 24, 32, 48, 64, 128, 256) -OutPath $icoOut
$master.Dispose()

Write-Host "Generated $pngOut ($((Get-Item $pngOut).Length) bytes)" -ForegroundColor Green
Write-Host "Generated $icoOut ($((Get-Item $icoOut).Length) bytes)" -ForegroundColor Green
