"""Draw the two scale comparisons used in the apparent-size lesson."""
from math import atan2, degrees
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'dist' / 'assets' / 'lessons'
SCALE = 235  # SVG units per metre on both axes and in both drawings
EYE_X, EYE_Y = 48, 138
SMALL, LARGE = '#ffca81', '#83e0da'


def geometry(diameter, distance):
    x = EYE_X + distance * SCALE
    radius = diameter * SCALE / 2
    angle = degrees(2 * atan2(diameter / 2, distance))
    return x, EYE_Y - radius, EYE_Y + radius, angle


def diagram(name, title, small_distance, large_distance):
    # The two diffusers are separate setups sharing the same observation point.
    sx, sy1, sy2, small_angle = geometry(0.65, small_distance)
    lx, ly1, ly2, large_angle = geometry(0.80, large_distance)
    origin = f'{EYE_X},{EYE_Y}'
    small_distance_label = f'{small_distance:.2f}' if small_distance == round(small_distance, 2) else str(small_distance)
    large_distance_label = f'{large_distance:.2f}'
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="400" height="350" viewBox="0 0 400 350" role="img" aria-labelledby="title desc">
  <title id="title">{title}</title>
  <desc id="desc">Two top views share the sitter’s point at left. The flat 65 cm face is {small_distance_label} m away and subtends {small_angle:.1f} degrees. The 80 cm face is {large_distance_label} m away and subtends {large_angle:.1f} degrees. Each face is perpendicular to the dashed centreline.</desc>
  <rect width="400" height="350" rx="8" fill="#17262d"/>
  <g font-family="DejaVu Sans, Arial, sans-serif" fill="#f3f5f2">
    <text x="19" y="29" font-size="21" font-weight="bold">{title}</text>
    <path d="M {origin} L {lx:.12g},{ly1:.12g} V {ly2:.12g} Z" fill="#28454c"/>
    <path d="M {lx:.12g},{ly1:.12g} L {origin} {lx:.12g},{ly2:.12g}" fill="none" stroke="{LARGE}" stroke-width="2.5"/>
    <path d="M {sx:.12g},{sy1:.12g} L {origin} {sx:.12g},{sy2:.12g}" fill="none" stroke="{SMALL}" stroke-width="2.5" stroke-dasharray="7 5"/>
    <path d="M {origin} H {max(sx,lx):.12g}" stroke="#abc2c7" stroke-width="1.5" stroke-dasharray="2 5"/>
    <line id="face-80" x1="{lx:.12g}" y1="{ly1:.12g}" x2="{lx:.12g}" y2="{ly2:.12g}" stroke="{LARGE}" stroke-width="7"/>
    <line id="face-65" x1="{sx:.12g}" y1="{sy1:.12g}" x2="{sx:.12g}" y2="{sy2:.12g}" stroke="{SMALL}" stroke-width="3"/>
    <g fill="{LARGE}">
      <circle cx="{lx:.12g}" cy="{ly1:.12g}" r="5"/><circle cx="{lx:.12g}" cy="{ly2:.12g}" r="5"/>
    </g>
    <g fill="{SMALL}">
      <path d="M {sx:.12g},{sy1-6:.12g} l 6,6 -6,6 -6,-6 Z"/><path d="M {sx:.12g},{sy2-6:.12g} l 6,6 -6,6 -6,-6 Z"/>
    </g>
    <circle id="sitter" cx="{EYE_X}" cy="{EYE_Y}" r="5" fill="#f3f5f2"/>
    <text x="20" y="119" font-size="18">Sitter</text>
    <path d="M 22,205 v 9 M 22,210 h {SCALE*0.40:.12g} M {22+SCALE*0.40:.12g},205 v 9" fill="none" stroke="#b8cbcd" stroke-width="2"/>
    <text x="{22+SCALE*0.20:.12g}" y="236" text-anchor="middle" fill="#ccdadc" font-size="17">40 cm</text>
    <path d="M 18,249 H 382" stroke="#50626a"/>
    <g fill="#c3d2d3" font-size="16">
      <text x="38" y="271">Diffuser</text><text x="158" y="271">Distance</text><text x="375" y="271" text-anchor="end">Angle</text>
    </g>
    <path d="M 22,287 l 6,6 -6,6 -6,-6 Z" fill="{SMALL}"/><circle cx="22" cy="325" r="5" fill="{LARGE}"/>
    <g font-size="20">
      <text x="38" y="300">65 cm</text><text x="158" y="300">{small_distance_label} m</text><text x="375" y="300" text-anchor="end">{small_angle:.1f}°</text>
      <text x="38" y="332">80 cm</text><text x="158" y="332">{large_distance_label} m</text><text x="375" y="332" text-anchor="end">{large_angle:.1f}°</text>
    </g>
  </g>
</svg>
'''
    (OUT / name).write_text(svg, encoding='utf-8')


if __name__ == '__main__':
    diagram('apparent-size-distance.svg', 'Same distance', 1.20, 1.20)
    diagram('apparent-size-angle.svg', 'Same angle', 0.8125, 1.00)
