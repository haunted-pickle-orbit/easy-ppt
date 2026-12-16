function New-HaoduIcon([string]$Destination) {
    Add-Type -AssemblyName System.Drawing
    $bitmap = [Drawing.Bitmap]::new(96,96)
    $graphics = [Drawing.Graphics]::FromImage($bitmap)
    $ink = [Drawing.Pen]::new([Drawing.ColorTranslator]::FromHtml('#174a38'),5)
    $sun = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#e99b3d'))
    $paper = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#fffdf5'))
    $ray = [Drawing.Pen]::new($sun,4)
    try {
        $graphics.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $graphics.Clear([Drawing.Color]::Transparent)
        $graphics.FillEllipse($paper,0,0,96,96)
        $graphics.FillEllipse($sun,33,22,30,30)
        $graphics.DrawLine($ray,48,11,48,17)
        $graphics.DrawLine($ray,28,17,33,22)
        $graphics.DrawLine($ray,68,17,63,22)
        $graphics.FillRectangle($paper,17,36,62,32)
        $ink.LineJoin = [Drawing.Drawing2D.LineJoin]::Round
        $graphics.DrawBezier($ink,19,34,29,34,41,38,48,45)
        $graphics.DrawBezier($ink,77,34,67,34,55,38,48,45)
        $graphics.DrawLine($ink,19,32,19,63)
        $graphics.DrawLine($ink,77,32,77,63)
        $graphics.DrawLine($ink,48,45,48,73)
        $graphics.DrawBezier($ink,19,61,29,61,40,65,48,73)
        $graphics.DrawBezier($ink,77,61,67,61,56,65,48,73)
        $graphics.DrawBezier($ink,15,69,27,69,38,74,48,80)
        $graphics.DrawBezier($ink,81,69,69,69,58,74,48,80)
        $png = [IO.MemoryStream]::new()
        $bitmap.Save($png,[Drawing.Imaging.ImageFormat]::Png)
        $writer = [IO.BinaryWriter]::new([IO.File]::Create($Destination))
        try {
            $writer.Write([byte[]](0,0,1,0,1,0,96,96,0,0,1,0,32,0))
            $writer.Write([int]$png.Length)
            $writer.Write([int]22)
            $writer.Write($png.ToArray())
        } finally { $writer.Dispose(); $png.Dispose() }
    } finally {
        $graphics.Dispose(); $bitmap.Dispose(); $ink.Dispose(); $ray.Dispose(); $sun.Dispose(); $paper.Dispose()
    }
}
