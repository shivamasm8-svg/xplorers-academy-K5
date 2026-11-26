param([Parameter(Mandatory)][string]$Dir)
# Renders every .html in $Dir to .pdf with headless Chrome, using a throwaway profile per file
# (sharing Boss's profile made his Chrome restart before).
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$ok = 0; $fail = @()
foreach ($h in Get-ChildItem $Dir -Filter *.html) {
  $pdf = [IO.Path]::ChangeExtension($h.FullName, '.pdf')
  $prof = Join-Path $env:TEMP ("xa_pdf_" + [guid]::NewGuid().ToString('N'))
  $url = 'file:///' + ($h.FullName -replace '\\','/' -replace ' ','%20')
  $p = Start-Process $chrome -ArgumentList @('--headless=new','--disable-gpu','--no-first-run',"--user-data-dir=$prof",'--no-pdf-header-footer',"--print-to-pdf=`"$pdf`"",$url) -PassThru -WindowStyle Hidden
  $p | Wait-Process -Timeout 60 -ErrorAction SilentlyContinue
  if (!$p.HasExited) { $p | Stop-Process -Force }
  Remove-Item $prof -Recurse -Force -ErrorAction SilentlyContinue
  if ((Test-Path $pdf) -and (Get-Item $pdf).Length -gt 5KB) { $ok++ } else { $fail += $h.Name }
}
"PDFs ok: $ok; failed: $($fail.Count) $($fail -join ', ')"
