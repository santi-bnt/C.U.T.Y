"""Shape text with HarfBuzz and return SVG path data per glyph (font units -> px)."""
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

class Font:
    def __init__(self, path):
        self.path = path
        self.tt = TTFont(path)
        self.gs = self.tt.getGlyphSet()
        blob = hb.Blob.from_file_path(path)
        self.hbfont = hb.Font(hb.Face(blob))
        self.upem = self.tt['head'].unitsPerEm
        self.order = self.tt.getGlyphOrder()
        os2 = self.tt['OS/2']
        self.cap = getattr(os2, 'sCapHeight', 0) or 700

    def glyphs(self, text, size, x=0.0, y=0.0, tracking=0.0):
        """Yield (char, path_d, advance_px). y is the baseline. tracking in em."""
        buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
        hb.shape(self.hbfont, buf, {"kern": True, "liga": False})
        s = size / self.upem
        out = []
        pen_x = x
        for info, pos, ch in zip(buf.glyph_infos, buf.glyph_positions, text):
            name = self.order[info.codepoint]
            sp = SVGPathPen(self.gs)
            tp = TransformPen(sp, (s, 0, 0, -s, pen_x + pos.x_offset * s, y - pos.y_offset * s))
            self.gs[name].draw(tp)
            adv = pos.x_advance * s + tracking * size
            out.append((ch, sp.getCommands(), adv))
            pen_x += adv
        return out, pen_x - x

    def width(self, text, size, tracking=0.0):
        return self.glyphs(text, size, tracking=tracking)[1] - tracking * size
