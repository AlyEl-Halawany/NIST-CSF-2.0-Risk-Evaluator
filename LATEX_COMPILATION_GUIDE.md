# LaTeX to PDF Compilation Guide

## Files Created

1. **project_proposal.tex** - LaTeX source for project proposal
2. **project_documentation.tex** - LaTeX source for technical documentation

## Prerequisites

You need a LaTeX distribution installed on your system.

### Option 1: Install MiKTeX (Recommended for Windows)

```powershell
winget install MiKTeX.MiKTeX
```

After installation, MiKTeX will automatically download required packages when you compile.

### Option 2: Install TeX Live

Download from: https://www.tug.org/texlive/

## Compilation Methods

### Method 1: Using Command Line (Recommended)

Open PowerShell in the project directory and run:

```powershell
# Compile Proposal
pdflatex project_proposal.tex
pdflatex project_proposal.tex

# Compile Documentation
pdflatex project_documentation.tex
pdflatex project_documentation.tex
```

**Note:** Run each command twice to generate table of contents and resolve references.

### Method 2: Using TeXworks (Comes with MiKTeX)

1. Open `project_proposal.tex` in TeXworks
2. Select "pdfLaTeX" from the dropdown
3. Click the green "Typeset" button
4. Repeat for `project_documentation.tex`

### Method 3: Using Visual Studio Code

1. Install "LaTeX Workshop" extension
2. Open the .tex file
3. Press `Ctrl+Alt+B` to build
4. Or click "Build LaTeX project" in the side panel

### Method 4: Using Overleaf (Online)

1. Go to https://www.overleaf.com
2. Create a new project
3. Upload the .tex file
4. Click "Recompile"

## Quick Compilation Script

Save this as `compile_latex.ps1`:

```powershell
# Compile Proposal
Write-Host "Compiling Project Proposal..." -ForegroundColor Green
pdflatex -interaction=nonstopmode project_proposal.tex
pdflatex -interaction=nonstopmode project_proposal.tex

# Compile Documentation
Write-Host "Compiling Project Documentation..." -ForegroundColor Green
pdflatex -interaction=nonstopmode project_documentation.tex
pdflatex -interaction=nonstopmode project_documentation.tex

# Clean up auxiliary files
Write-Host "Cleaning up auxiliary files..." -ForegroundColor Yellow
Remove-Item *.aux, *.log, *.out, *.toc -ErrorAction SilentlyContinue

Write-Host "Done! PDFs generated successfully." -ForegroundColor Green
```

Then run:
```powershell
.\compile_latex.ps1
```

## Expected Output Files

After compilation, you'll have:
- `project_proposal.pdf` - Professional PDF of your proposal
- `project_documentation.pdf` - Professional PDF of your documentation

## LaTeX Features Included

### Project Proposal
- ✅ Professional title page
- ✅ Table of contents
- ✅ Color-coded sections (blue theme)
- ✅ Formatted lists and bullet points
- ✅ Page headers and footers
- ✅ Hyperlinked table of contents

### Project Documentation
- ✅ Professional title page
- ✅ Automatic table of contents
- ✅ Color-coded sections
- ✅ Code syntax highlighting
- ✅ Mathematical equations
- ✅ **Professional TikZ diagrams** (2 figures)
  - Figure 1: Four-Layer System Architecture
  - Figure 2: Three-Stage Risk Calculation Process
- ✅ Structured subsections
- ✅ Professional formatting
- ✅ Page numbering

## Customization

### Change Colors
Edit these lines in the .tex files:
```latex
\definecolor{titleblue}{RGB}{59,130,246}
\definecolor{sectionblue}{RGB}{96,165,250}
```

### Change Margins
Edit this line:
```latex
\usepackage[margin=1in]{geometry}
```

### Change Font Size
Edit the document class:
```latex
\documentclass[12pt,a4paper]{article}  % Change 12pt to 10pt or 11pt
```

## Troubleshooting

### Error: "pdflatex not found"
- Make sure MiKTeX or TeX Live is installed
- Restart your terminal after installation
- Check if LaTeX is in your PATH

### Error: Missing packages
- MiKTeX will auto-install packages
- Or manually install: `mpm --install=<package-name>`

### Error: Compilation fails
- Check the .log file for detailed errors
- Make sure all special characters are escaped
- Run compilation twice for references

## Required LaTeX Packages

Both documents use these packages (auto-installed by MiKTeX):
- inputenc (UTF-8 encoding)
- geometry (page margins)
- graphicx (images)
- hyperref (hyperlinks)
- xcolor (colors)
- fancyhdr (headers/footers)
- titlesec (section formatting)
- enumitem (list formatting)
- listings (code blocks)
- amsmath (equations - documentation only)
- float (figure placement - documentation only)

## Tips

1. **Always compile twice** to get correct table of contents and page numbers
2. **Check the .log file** if you encounter errors
3. **Use Overleaf** if you don't want to install LaTeX locally
4. **Backup your .tex files** before making major changes

## Converting Back to Markdown

If you need to convert PDF back to Markdown:
```powershell
pandoc project_proposal.pdf -o project_proposal_new.md
```

---

**Ready to compile!** Just run `pdflatex` on each .tex file twice, and you'll have professional PDFs. 🎉
