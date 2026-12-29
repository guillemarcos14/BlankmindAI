"""Prepare the pinned JS Paint runtime used by Blanked."""
import argparse
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / 'local-media' / 'jspaint'
REPOSITORY = 'https://github.com/1j01/jspaint.git'
REVISION = '53be67ab8c47cc0d2168899e7481bc04839c4c81'


def git(directory, *args):
    return subprocess.check_output(['git', '-C', directory, *args], text=True).strip()


def replace_once(source, old, new):
    if source.count(old) != 1:
        raise SystemExit('The pinned JS Paint source differs from the expected version.')
    return source.replace(old, new, 1)


def prepare(source):
    if git(source, 'rev-parse', 'HEAD') != REVISION or git(source, 'status', '--porcelain'):
        raise SystemExit(f'Use a clean JS Paint checkout at {REVISION}.')

    localization = (source / 'src' / 'app-localization.js').read_text(encoding='utf-8')
    start = localization.index('\t// @ts-ignore\n\tconst accepted_languages')
    end = localization.index('\n\tvar language_to_default_region', start)
    localization = localization[:start] + '\tconst accepted_languages = ["en"];\n' + localization[end:]
    start = localization.index('\tconst available_languages = ')
    end = localization.index('\n', start)
    localization = localization[:start] + '\tconst available_languages = ["en"];' + localization[end:]

    app = (source / 'src' / 'app.js').read_text(encoding='utf-8')
    app = replace_once(app, 'import { show_help }', 'import { newCanvasSize, fitCanvasOnMobile } from "./paint-mobile.js";\nimport { show_help }')
    app = replace_once(app, 'localStore.get({\n\twidth: default_canvas_width,\n\theight: default_canvas_height,\n},', 'localStore.get(newCanvasSize($canvas_area[0], {\n\twidth: default_canvas_width,\n\theight: default_canvas_height,\n}),')
    app = replace_once(app, 'if (window.initial_system_file_handle)', 'fitCanvasOnMobile($canvas_area[0], main_canvas, set_magnification);\n\nif (window.initial_system_file_handle)')

    theme = (source / 'src' / 'theme.js').read_text(encoding='utf-8')
    theme = replace_once(theme, 'const is_december = new Date().getMonth() === 11;', 'const is_december = false; // Preserve Blanked’s classic theme on first launch.')

    TARGET.mkdir(parents=True, exist_ok=True)
    for folder in ('audio', 'help', 'images', 'lib', 'src', 'styles', 'svg-paint'):
        shutil.copytree(source / folder, TARGET / folder, dirs_exist_ok=True)
    for name in ('index.html', 'about.html', 'privacy.html', 'manifest.webmanifest', 'favicon.ico', 'LICENSE.txt'):
        shutil.copyfile(source / name, TARGET / name)
    (TARGET / 'src' / 'app-localization.js').write_text(localization, encoding='utf-8')
    (TARGET / 'src' / 'app.js').write_text(app, encoding='utf-8')
    (TARGET / 'src' / 'theme.js').write_text(theme, encoding='utf-8')
    shutil.copyfile(ROOT / 'src' / 'paint-mobile.js', TARGET / 'src' / 'paint-mobile.js')
    print(f'Prepared JS Paint in {TARGET}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--from', dest='source', type=Path, help='Use an existing checkout of the pinned revision.')
    args = parser.parse_args()
    if args.source:
        prepare(args.source)
    else:
        with TemporaryDirectory(prefix='blanked-paint-') as checkout:
            git(checkout, 'init')
            git(checkout, 'fetch', '--depth=1', REPOSITORY, REVISION)
            git(checkout, 'checkout', '--detach', 'FETCH_HEAD')
            prepare(Path(checkout))
