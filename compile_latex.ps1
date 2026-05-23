# Compile Proposal
Write-Host "Compiling Project Proposal..." -ForegroundColor Green
pdflatex -interaction=nonstopmode project_proposal.tex
pdflatex -interaction=nonstopmode project_proposal.tex

# Compile Documentation
Write-Host "`nCompiling Project Documentation..." -ForegroundColor Green
pdflatex -interaction=nonstopmode project_documentation.tex
pdflatex -interaction=nonstopmode project_documentation.tex

# Clean up auxiliary files
Write-Host "`nCleaning up auxiliary files..." -ForegroundColor Yellow
Remove-Item *.aux, *.log, *.out, *.toc -ErrorAction SilentlyContinue

Write-Host "`nDone! PDFs generated successfully." -ForegroundColor Green
Write-Host "Files created:" -ForegroundColor Cyan
Write-Host "  - project_proposal.pdf" -ForegroundColor White
Write-Host "  - project_documentation.pdf" -ForegroundColor White
