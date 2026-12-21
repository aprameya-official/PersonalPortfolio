"""Regenerate compact variable fonts with fonttools[woff] after changing fonts."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

# Keep ASCII, the portfolio's punctuation, and all weights and OpenType features.
# Other Latin characters (e.g. names typed in the form) use the full fonts.
glyphs = list(range(32, 127)) + list(map(ord, " ¡©·×é–—‘’“”…←↑→↓↗"))
fonts = Path("public/fonts")
manrope = Path("node_modules/@fontsource-variable/manrope")
for family, path in [
    ("Geist", fonts / "Geist-latin.woff2"),
    ("GeistMono", fonts / "GeistMono-latin.woff2"),
    ("Manrope", manrope / "files/manrope-latin-wght-normal.woff2"),
]:
    font = TTFont(path)
    options = subset.Options()
    options.layout_features = ["*"]
    builder = subset.Subsetter(options)
    builder.populate(unicodes=glyphs)
    builder.subset(font)
    font.save(fonts / f"{family}-ui.woff2")
# The hero name uses a single fixed weight. Keep the complete variable face
# available for all other headings, including names added in the future.
name = TTFont(fonts / "Manrope-ui.woff2")
instantiateVariableFont(name, {"wght": 770}, inplace=True)
builder = subset.Subsetter(options)
builder.populate(text="Aprameya Pattnaik.")
builder.subset(name)
name.save(fonts / "Manrope-name.woff2")
(fonts / "manrope-license.txt").write_bytes((manrope / "LICENSE").read_bytes())
