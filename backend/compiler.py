import subprocess
import tempfile
import os


def compile_latex(source: str) -> tuple[bytes | None, str]:
    with tempfile.TemporaryDirectory() as tmpdir:
        tex_path = os.path.join(tmpdir, "resume.tex")
        pdf_path = os.path.join(tmpdir, "resume.pdf")

        with open(tex_path, "w") as f:
            f.write(source)

        try:
            result = subprocess.run(
                [
                    "pdflatex",
                    "-interaction=nonstopmode",
                    "-halt-on-error",
                    "-output-directory",
                    tmpdir,
                    tex_path,
                ],
                capture_output=True,
                text=True,
                timeout=30,
            )
        except FileNotFoundError:
            return None, (
                "pdflatex not found on this system.\n\n"
                "Install it with:\n"
                "  Manjaro/Arch:  sudo pacman -S texlive-basic texlive-latex\n"
                "  Ubuntu/Debian: sudo apt install texlive-latex-base\n"
                "  macOS:         brew install --cask mactex-no-gui\n\n"
                "If pdflatex is installed but shows 'format file not found', run:\n"
                "  sudo fmtutil-sys --byfmt pdflatex"
            )
        except subprocess.TimeoutExpired:
            return None, "Compilation timed out (30s limit)"

        if os.path.exists(pdf_path):
            with open(pdf_path, "rb") as f:
                return f.read(), ""

        log_path = os.path.join(tmpdir, "resume.log")
        errors = result.stdout
        if os.path.exists(log_path):
            with open(log_path, "r") as f:
                log_content = f.read()
            error_lines = [l for l in log_content.splitlines() if l.startswith("!")]
            if error_lines:
                errors = "\n".join(error_lines)
        return None, errors
