$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$pngOut = Join-Path $dir 'mellon-256.png'
$icoOut = Join-Path $dir 'mellon.ico'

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
    $path.AddArc($X, $Y, $d, $d, 180, 90)
    $path.AddArc($X + $Width - $d, $Y, $d, $d, 270, 90)
    $path.AddArc($X + $Width - $d, $Y + $Height - $d, $d, $d, 0, 90)
    $path.AddArc($X, $Y + $Height - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Render-MellonMaster {
    param([int]$Size = 512)

    $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.Clear([System.Drawing.Color]::Transparent)

    $s = [float]$Size
    $pad = $s * 0.055
    $bw = $s - $pad * 2.0
    $radius = $s * 0.22

    # Soft ambient drop shadow
    for ($i = 3; $i -ge 1; $i--) {
        $spread = $i * ($s * 0.009)
        $sp = New-RoundedRectPath ($pad - $spread * 0.25) ($pad + $spread * 0.65) ($bw + $spread * 0.5) ($bw + $spread * 0.5) ($radius + $spread * 0.3)
        $sb = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(20, 8, 22, 16))
        $g.FillPath($sb, $sp)
        $sb.Dispose()
        $sp.Dispose()
    }

    # Main rounded squircle badge (Shire Emerald radial/diagonal gradient)
    $badgePath = New-RoundedRectPath $pad $pad $bw $bw $radius
    $p1 = New-Object System.Drawing.PointF([float]$pad, [float]$pad)
    $p2 = New-Object System.Drawing.PointF([float]($pad + $bw), [float]($pad + $bw))
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $p1,
        $p2,
        [System.Drawing.Color]::FromArgb(255, 29, 126, 89),
        [System.Drawing.Color]::FromArgb(255, 11, 56, 39)
    )
    $cb = New-Object System.Drawing.Drawing2D.ColorBlend
    $cb.Colors = @(
        [System.Drawing.Color]::FromArgb(255, 34, 138, 97),
        [System.Drawing.Color]::FromArgb(255, 22, 102, 71),
        [System.Drawing.Color]::FromArgb(255, 10, 52, 36)
    )
    $cb.Positions = [float[]]@(0.0, 0.48, 1.0)
    $bgBrush.InterpolationColors = $cb
    $g.FillPath($bgBrush, $badgePath)
    $bgBrush.Dispose()

    # Subtle upper sheen inside badge
    $g.SetClip($badgePath)
    $sheenPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $sheenPath.AddEllipse([float]($pad - $bw * 0.15), [float]($pad - $bw * 0.45), [float]($bw * 1.3), [float]($bw * 0.95))
    $sheenBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($sheenPath)
    $sheenBrush.CenterColor = [System.Drawing.Color]::FromArgb(52, 240, 232, 198)
    $sheenBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 240, 232, 198))
    $g.FillPath($sheenBrush, $sheenPath)
    $sheenBrush.Dispose()
    $sheenPath.Dispose()
    $g.ResetClip()

    # Outer gold rim around badge
    $rimPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(190, 214, 160, 58), [float]($s * 0.014))
    $g.DrawPath($rimPen, $badgePath)
    $rimPen.Dispose()
    $badgePath.Dispose()

    # Fellowship compass ring (gold double circle)
    $cx = [float]($s * 0.5)
    $cy = [float]($s * 0.5)
    $rOuter = [float]($s * 0.315)
    $rInner = [float]($s * 0.258)

    $gp1 = New-Object System.Drawing.PointF([float]($cx - $rOuter), [float]($cy - $rOuter))
    $gp2 = New-Object System.Drawing.PointF([float]($cx + $rOuter), [float]($cy + $rOuter))
    $goldGrad = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $gp1,
        $gp2,
        [System.Drawing.Color]::FromArgb(255, 246, 212, 118),
        [System.Drawing.Color]::FromArgb(255, 179, 116, 24)
    )
    $cbGold = New-Object System.Drawing.Drawing2D.ColorBlend
    $cbGold.Colors = @(
        [System.Drawing.Color]::FromArgb(255, 249, 222, 140),
        [System.Drawing.Color]::FromArgb(255, 206, 144, 34),
        [System.Drawing.Color]::FromArgb(255, 236, 189, 86),
        [System.Drawing.Color]::FromArgb(255, 164, 102, 18)
    )
    $cbGold.Positions = [float[]]@(0.0, 0.35, 0.72, 1.0)
    $goldGrad.InterpolationColors = $cbGold

    $outerPen = New-Object System.Drawing.Pen($goldGrad, [float]($s * 0.044))
    $g.DrawEllipse($outerPen, [float]($cx - $rOuter), [float]($cy - $rOuter), [float]($rOuter * 2.0), [float]($rOuter * 2.0))
    $outerPen.Dispose()

    # Recessed dark emerald inner dial
    $dialBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 10, 46, 33))
    $g.FillEllipse($dialBrush, [float]($cx - $rInner), [float]($cy - $rInner), [float]($rInner * 2.0), [float]($rInner * 2.0))
    $dialBrush.Dispose()

    # Fine inner engraved ring
    $innerPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(145, 234, 188, 88), [float]($s * 0.008))
    $rTick = [float]($s * 0.236)
    $g.DrawEllipse($innerPen, [float]($cx - $rTick), [float]($cy - $rTick), [float]($rTick * 2.0), [float]($rTick * 2.0))
    $innerPen.Dispose()

    # Four cardinal compass ticks (N, E, S, W)
    $tickBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 247, 218, 132))
    $tr = [float]($s * 0.022)
    foreach ($deg in @(0, 90, 180, 270)) {
        $rad = $deg * [Math]::PI / 180.0
        $tx = [float]($cx + [Math]::Cos($rad) * ($s * 0.315))
        $ty = [float]($cy + [Math]::Sin($rad) * ($s * 0.315))
        $pts = [System.Drawing.PointF[]]@(
            (New-Object System.Drawing.PointF($tx, [float]($ty - $tr))),
            (New-Object System.Drawing.PointF([float]($tx + $tr), $ty)),
            (New-Object System.Drawing.PointF($tx, [float]($ty + $tr))),
            (New-Object System.Drawing.PointF([float]($tx - $tr), $ty))
        )
        $g.FillPolygon($tickBrush, $pts)
    }
    $tickBrush.Dispose()

    # Classic engraved serif monogram "M" (for Mellon B1)
    $fontFamily = $null
    foreach ($name in @('Georgia', 'Times New Roman', 'Palatino Linotype', 'Serif')) {
        try {
            $ff = New-Object System.Drawing.FontFamily($name)
            $fontFamily = $ff
            break
        } catch { }
    }
    $fontSize = [float]($s * 0.275)
    $font = New-Object System.Drawing.Font($fontFamily, $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center

    # Subtle shadow under M
    $mShadow = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(145, 5, 20, 14))
    $rectShadow = New-Object System.Drawing.RectangleF([float]0, [float]($s * 0.015), $s, [float]($s * 0.94))
    $g.DrawString('M', $font, $mShadow, $rectShadow, $sf)
    $mShadow.Dispose()

    # Gold M
    $rectM = New-Object System.Drawing.RectangleF([float]0, [float](-$s * 0.008), $s, [float]($s * 0.94))
    $g.DrawString('M', $font, $goldGrad, $rectM, $sf)

    # Small golden crown diamond dot beneath the M ("B1" jewel)
    $jy = [float]($cy + $s * 0.145)
    $jr = [float]($s * 0.026)
    $jewelPts = [System.Drawing.PointF[]]@(
        (New-Object System.Drawing.PointF($cx, [float]($jy - $jr))),
        (New-Object System.Drawing.PointF([float]($cx + $jr), $jy)),
        (New-Object System.Drawing.PointF($cx, [float]($jy + $jr))),
        (New-Object System.Drawing.PointF([float]($cx - $jr), $jy))
    )
    $jewelBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 250, 224, 140))
    $g.FillPolygon($jewelBrush, $jewelPts)
    $jewelBrush.Dispose()

    $font.Dispose()
    $sf.Dispose()
    $goldGrad.Dispose()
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
    # ICONDIR header
    $bw.Write([uint16]0)             # reserved
    $bw.Write([uint16]1)             # type: 1 = icon
    $bw.Write([uint16]$frames.Count) # image count

    $offset = 6 + (16 * $frames.Count)
    foreach ($frame in $frames) {
        $dim = if ($frame.Size -ge 256) { [byte]0 } else { [byte]$frame.Size }
        $bw.Write($dim)                       # width
        $bw.Write($dim)                       # height
        $bw.Write([byte]0)                    # palette colors
        $bw.Write([byte]0)                    # reserved
        $bw.Write([uint16]1)                  # color planes
        $bw.Write([uint16]32)                 # bits per pixel
        $bw.Write([uint32]$frame.Data.Length) # bytes in resource
        $bw.Write([uint32]$offset)            # offset from start of file
        $offset += $frame.Data.Length
    }
    foreach ($frame in $frames) {
        $bw.Write($frame.Data)
    }
    $bw.Flush()
    $bw.Dispose()
    $fs.Dispose()
}

$master = Render-MellonMaster -Size 512
$png256 = Resize-Bitmap -Source $master -Size 256
$png256.Save($pngOut, [System.Drawing.Imaging.ImageFormat]::Png)
$png256.Dispose()

Write-PngIco -Master $master -Sizes @(16, 24, 32, 48, 64, 128, 256) -OutPath $icoOut
$master.Dispose()

Write-Host "Generated $pngOut ($((Get-Item $pngOut).Length) bytes)" -ForegroundColor Green
Write-Host "Generated $icoOut ($((Get-Item $icoOut).Length) bytes)" -ForegroundColor Green
