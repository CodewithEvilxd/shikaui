"""Procedural real-media wax crayon & cold-press cotton paper texture generator for ShikaUI Z-Crayon v3.
100% original numpy/Pillow synthesis from seeded RNG — zero third-party images or assets.
"""
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join("packages", "z-crayon", "assets")
os.makedirs(OUT, exist_ok=True)


def tileable_noise(h, w, scale, seed):
    """Smooth periodic value noise tiled seamlessly in [0, 1]."""
    rng = np.random.default_rng(seed)
    gh = max(2, int(round(h / scale)))
    gw = max(2, int(round(w / scale)))
    grid = rng.random((gh, gw), dtype=np.float32)
    yy = (np.arange(h, dtype=np.float32) / h) * gh
    xx = (np.arange(w, dtype=np.float32) / w) * gw
    y0 = np.floor(yy).astype(np.int32) % gh
    x0 = np.floor(xx).astype(np.int32) % gw
    y1 = (y0 + 1) % gh
    x1 = (x0 + 1) % gw
    fy = yy - np.floor(yy)
    fx = xx - np.floor(xx)
    # smoothstep
    uy = fy * fy * (3 - 2 * fy)
    ux = fx * fx * (3 - 2 * fx)
    a = grid[y0[:, None], x0[None, :]]
    b = grid[y0[:, None], x1[None, :]]
    c = grid[y1[:, None], x0[None, :]]
    d = grid[y1[:, None], x1[None, :]]
    return (a * (1 - ux) + b * ux) * (1 - uy[:, None]) + (c * (1 - ux) + d * ux) * uy[:, None]


def paper_tooth(h, w, seed=11):
    """Cold-press sketchbook paper tooth field in [0, 1]."""
    n1 = tileable_noise(h, w, 24, seed)
    n2 = tileable_noise(h, w, 9, seed + 7)
    n3 = tileable_noise(h, w, 3.5, seed + 19)
    rng = np.random.default_rng(seed + 31)
    fine = rng.random((h, w), dtype=np.float32)
    f = 0.34 * n1 + 0.30 * n2 + 0.22 * n3 + 0.14 * fine
    f = (f - f.min()) / (f.max() - f.min() + 1e-6)
    return f


def make_paper():
    h, w = 320, 320
    tooth = paper_tooth(h, w, seed=101)
    mottle = tileable_noise(h, w, 64, seed=202)
    rng = np.random.default_rng(303)
    # Bright warm cream sketchbook cotton base (#fcf9f2)
    r = 253 - (1.0 - tooth) * 12 - (1.0 - mottle) * 4
    g = 249 - (1.0 - tooth) * 14 - (1.0 - mottle) * 5
    b = 240 - (1.0 - tooth) * 17 - (1.0 - mottle) * 6
    arr = np.stack([np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255)], axis=-1).astype(np.uint8)
    img = Image.fromarray(arr, mode="RGB")
    draw = ImageDraw.Draw(img, "RGBA")
    # Tiny pulp fibers wrapped seamlessly across tile edges
    for _ in range(260):
        x0 = rng.uniform(0, w)
        y0 = rng.uniform(0, h)
        ang = rng.uniform(0, math.pi * 2)
        ln = rng.uniform(4, 15)
        mx = x0 + math.cos(ang + 0.28) * ln * 0.5
        my = y0 + math.sin(ang + 0.28) * ln * 0.5
        x1 = x0 + math.cos(ang) * ln
        y1 = y0 + math.sin(ang) * ln
        col = (182, 165, 134, int(rng.uniform(22, 48))) if rng.random() < 0.72 else (255, 253, 246, int(rng.uniform(45, 95)))
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                draw.line([(x0 + ox, y0 + oy), (mx + ox, my + oy), (x1 + ox, y1 + oy)], fill=col, width=1)
    # Natural micro specks
    for _ in range(420):
        px = int(rng.uniform(0, w))
        py = int(rng.uniform(0, h))
        rad = 0 if rng.random() < 0.8 else 1
        col = (160, 140, 110, int(rng.uniform(20, 52)))
        draw.ellipse([px - rad, py - rad, px + rad, py + rad], fill=col)
    img.save(os.path.join(OUT, "paper.webp"), "WEBP", quality=88, method=6)


def make_wax_overlay():
    """Seamless RGBA wax crayon rub texture: crisp white tooth pits + darker directional wax streaks."""
    h, w = 192, 192
    tooth = paper_tooth(h, w, seed=404)
    rng = np.random.default_rng(505)
    raw = Image.new("L", (w, h), 0)
    dr = ImageDraw.Draw(raw)
    for _ in range(680):
        x = rng.uniform(0, w)
        y = rng.uniform(0, h)
        ln = rng.uniform(12, 42)
        ang = rng.normal(-0.56, 0.14)
        dx = math.cos(ang) * ln
        dy = math.sin(ang) * ln
        val = int(rng.uniform(65, 225))
        wid = int(rng.choice([1, 1, 2, 2, 3]))
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                dr.line([(x + ox, y + oy), (x + dx + ox, y + dy + oy)], fill=val, width=wid)
    streak1 = np.asarray(raw, dtype=np.float32) / 255.0
    pit_strength = np.clip((0.57 - tooth) * 2.25, 0.0, 1.0)
    white_mask = np.clip(pit_strength * (0.48 + 0.72 * streak1), 0.0, 1.0)
    speck = (rng.random((h, w), dtype=np.float32) > 0.79).astype(np.float32) * np.clip(0.68 - tooth, 0.0, 1.0) * 0.9
    white_a = np.clip((white_mask * 0.62 + speck * 0.42), 0.0, 0.72)
    ridge_mask = np.clip((tooth - 0.56) * 2.0, 0.0, 1.0) * np.clip(streak1 * 1.15, 0.0, 1.0)
    dark_a = np.clip(ridge_mask * 0.22, 0.0, 0.22)
    out_a = np.clip(white_a + dark_a * (1.0 - white_a), 0.0, 1.0)
    w_frac = np.where(out_a > 1e-4, white_a / (out_a + 1e-6), 1.0)
    r = w_frac * 255.0 + (1.0 - w_frac) * 22.0
    g = w_frac * 251.0 + (1.0 - w_frac) * 28.0
    b = w_frac * 242.0 + (1.0 - w_frac) * 44.0
    rgba = np.stack([r, g, b, out_a * 255.0], axis=-1).clip(0, 255).astype(np.uint8)
    Image.fromarray(rgba, mode="RGBA").save(os.path.join(OUT, "wax.webp"), "WEBP", quality=76, method=6)


def sample_polyline(pts, step=1.4):
    out = []
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        dist = math.hypot(x1 - x0, y1 - y0)
        n = max(1, int(math.ceil(dist / step)))
        for k in range(n):
            t = k / n
            out.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
    out.append(pts[-1])
    return out


def wobble_points(pts, amp=1.3, freq=0.14, seed=1, closed=True):
    rng = np.random.default_rng(seed)
    dense = sample_polyline(pts, step=2.2)
    n = len(dense)
    ph1 = rng.uniform(0, 6.28)
    ph2 = rng.uniform(0, 6.28)
    out = []
    for i, (x, y) in enumerate(dense):
        p_prev = dense[(i - 1) % n] if closed else dense[max(0, i - 1)]
        p_next = dense[(i + 1) % n] if closed else dense[min(n - 1, i + 1)]
        tx, ty = p_next[0] - p_prev[0], p_next[1] - p_prev[1]
        ln = math.hypot(tx, ty) + 1e-6
        nx, ny = -ty / ln, tx / ln
        w = amp * (0.62 * math.sin(i * freq + ph1) + 0.38 * math.sin(i * freq * 2.3 + ph2)) + rng.normal(0, amp * 0.25)
        out.append((x + nx * w, y + ny * w))
    return out


def stamp_crayon_stroke(canvas_alpha, pts, radius=2.6, density=1.0, pressure=0.92, seed=1, taper=False, tooth=None):
    """Stamp grainy dry-brush charcoal/wax dabs onto a float32 alpha array [0..1]."""
    h, w = canvas_alpha.shape
    rng = np.random.default_rng(seed)
    dense = sample_polyline(pts, step=max(0.9, radius * 0.42))
    n = len(dense)
    for i, (px, py) in enumerate(dense):
        r = radius
        pr = pressure
        if taper:
            t = i / max(1, n - 1)
            edge = min(t, 1.0 - t) / 0.10
            edge = max(0.16, min(1.0, edge))
            r = radius * (0.35 + 0.65 * edge)
            pr = pressure * (0.45 + 0.55 * edge)
        # Dab jitter & dry-brush breakups
        dabs = max(2, int(round(3.2 * density)))
        for _ in range(dabs):
            jx = px + rng.normal(0, r * 0.24)
            jy = py + rng.normal(0, r * 0.24)
            ix0 = max(0, int(math.floor(jx - r - 1)))
            ix1 = min(w - 1, int(math.ceil(jx + r + 1)))
            iy0 = max(0, int(math.floor(jy - r - 1)))
            iy1 = min(h - 1, int(math.ceil(jy + r + 1)))
            if ix1 < ix0 or iy1 < iy0:
                continue
            yy, xx = np.mgrid[iy0:iy1 + 1, ix0:ix1 + 1]
            d = np.sqrt((xx - jx) ** 2 + (yy - jy) ** 2)
            mask = np.clip(1.0 - (d / (r + 0.4)), 0.0, 1.0)
            if tooth is not None:
                th = tooth[iy0:iy1 + 1, ix0:ix1 + 1]
                # Break stroke smoothly over deep paper valleys!
                grain = np.clip((th - 0.16) * 1.95, 0.0, 1.0)
                mask = mask * grain
            alpha_dab = mask * pr * rng.uniform(0.45, 0.95)
            # soft screen union
            cur = canvas_alpha[iy0:iy1 + 1, ix0:ix1 + 1]
            canvas_alpha[iy0:iy1 + 1, ix0:ix1 + 1] = cur + (1.0 - cur) * alpha_dab


def alpha_to_ink_rgba(alpha, color=(23, 29, 43)):
    h, w = alpha.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[..., 0] = color[0]
    rgba[..., 1] = color[1]
    rgba[..., 2] = color[2]
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(rgba, mode="RGBA")


def rounded_rect_pts(x0, y0, x1, y1, r, seg=10):
    pts = []
    corners = [
        (x1 - r, y0 + r, -math.pi / 2, 0),
        (x1 - r, y1 - r, 0, math.pi / 2),
        (x0 + r, y1 - r, math.pi / 2, math.pi),
        (x0 + r, y0 + r, math.pi, 3 * math.pi / 2),
    ]
    for cx, cy, a0, a1 in corners:
        for k in range(seg + 1):
            a = a0 + (a1 - a0) * (k / seg)
            pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    pts.append(pts[0])
    return pts


def ellipse_pts(cx, cy, rx, ry, seg=56):
    pts = [(cx + math.cos(2 * math.pi * i / seg) * rx, cy + math.sin(2 * math.pi * i / seg) * ry) for i in range(seg)]
    pts.append(pts[0])
    return pts


def make_frame():
    """320x220 9-slice border-image frame: chunky double-pass stippled charcoal crayon."""
    h, w = 220, 320
    tooth = paper_tooth(h, w, seed=11)
    a = np.zeros((h, w), dtype=np.float32)
    # Main chunky crayon pass
    p1 = wobble_points(rounded_rect_pts(11, 11, w - 11, h - 11, 20), amp=1.65, freq=0.13, seed=12)
    stamp_crayon_stroke(a, p1, radius=3.5, density=1.15, pressure=0.95, seed=13, tooth=tooth)
    # Secondary light sketchy offset pass (gives authentic hand-drawn feel!)
    p2 = wobble_points(rounded_rect_pts(13.5, 9.5, w - 10, h - 12.5, 20), amp=2.1, freq=0.17, seed=14)
    stamp_crayon_stroke(a, p2, radius=1.9, density=0.75, pressure=0.52, seed=15, tooth=tooth)
    alpha_to_ink_rgba(a).save(os.path.join(OUT, "frame.webp"), "WEBP", lossless=False, quality=90, method=6)


def make_pill():
    """280x96 9-slice pill button outline: bold stippled crayon capsule."""
    h, w = 96, 280
    tooth = paper_tooth(h, w, seed=21)
    a = np.zeros((h, w), dtype=np.float32)
    p1 = wobble_points(rounded_rect_pts(11, 11, w - 11, h - 11, 37, seg=14), amp=0.95, freq=0.14, seed=22)
    stamp_crayon_stroke(a, p1, radius=4.0, density=1.25, pressure=0.96, seed=23, tooth=tooth)
    p2 = wobble_points(rounded_rect_pts(12.2, 10.2, w - 10.2, h - 11.8, 37, seg=14), amp=1.25, freq=0.20, seed=24)
    stamp_crayon_stroke(a, p2, radius=2.0, density=0.75, pressure=0.48, seed=25, tooth=tooth)
    alpha_to_ink_rgba(a).save(os.path.join(OUT, "pill.webp"), "WEBP", quality=90, method=6)


def make_box():
    """96x96 checkbox frame."""
    h, w = 96, 96
    tooth = paper_tooth(h, w, seed=31)
    a = np.zeros((h, w), dtype=np.float32)
    p1 = wobble_points(rounded_rect_pts(12, 12, w - 12, h - 12, 18, seg=8), amp=1.8, freq=0.24, seed=32)
    stamp_crayon_stroke(a, p1, radius=4.2, density=1.25, pressure=0.96, seed=33, tooth=tooth)
    p2 = wobble_points(rounded_rect_pts(13, 11, w - 11, h - 13, 18, seg=8), amp=2.1, freq=0.31, seed=34)
    stamp_crayon_stroke(a, p2, radius=2.0, density=0.75, pressure=0.45, seed=35, tooth=tooth)
    alpha_to_ink_rgba(a).save(os.path.join(OUT, "box.webp"), "WEBP", quality=90, method=6)


def make_switch():
    """180x96 toggle track outline."""
    h, w = 96, 180
    tooth = paper_tooth(h, w, seed=41)
    a = np.zeros((h, w), dtype=np.float32)
    p1 = wobble_points(rounded_rect_pts(10, 11, w - 10, h - 11, 37, seg=14), amp=1.55, freq=0.19, seed=42)
    stamp_crayon_stroke(a, p1, radius=4.2, density=1.2, pressure=0.96, seed=43, tooth=tooth)
    p2 = wobble_points(rounded_rect_pts(12, 10, w - 9, h - 12, 37, seg=14), amp=1.9, freq=0.26, seed=44)
    stamp_crayon_stroke(a, p2, radius=2.1, density=0.7, pressure=0.46, seed=45, tooth=tooth)
    alpha_to_ink_rgba(a).save(os.path.join(OUT, "switch.webp"), "WEBP", quality=90, method=6)


def make_disc():
    """144x144 circular outline + matching textured fill mask + curved wax glint."""
    h, w = 144, 144
    tooth = paper_tooth(h, w, seed=51)
    a = np.zeros((h, w), dtype=np.float32)
    p1 = wobble_points(ellipse_pts(72, 72, 57, 57, seg=64), amp=1.8, freq=0.22, seed=52)
    stamp_crayon_stroke(a, p1, radius=4.5, density=1.25, pressure=0.97, seed=53, tooth=tooth)
    p2 = wobble_points(ellipse_pts(73, 71, 56.5, 58, seg=64), amp=2.2, freq=0.28, seed=54)
    stamp_crayon_stroke(a, p2, radius=2.2, density=0.7, pressure=0.48, seed=55, tooth=tooth)
    alpha_to_ink_rgba(a).save(os.path.join(OUT, "disc.webp"), "WEBP", quality=90, method=6)

    # Organic scribbled fill mask inside circle (with rough tooth breaks!)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dist = np.sqrt((xx - 72) ** 2 + (yy - 72) ** 2)
    base = np.clip((58.5 - dist) / 2.2, 0.0, 1.0)
    fill_a = np.zeros((h, w), dtype=np.float32)
    # Dense diagonal zig-zag scrub covering circle
    rng = np.random.default_rng(56)
    sc_pts = []
    for k in range(-9, 10):
        t = k * 10.5
        if k % 2 == 0:
            sc_pts.append((12 + t, 132 + t * 0.3))
            sc_pts.append((132 + t * 0.3, 12 + t))
        else:
            sc_pts.append((132 + t * 0.3, 12 + t))
            sc_pts.append((12 + t, 132 + t * 0.3))
    stamp_crayon_stroke(fill_a, sc_pts, radius=8.2, density=1.0, pressure=0.94, seed=57, tooth=tooth)
    # Blend solid base + scribble so circle feels robustly filled yet toothy!
    mask = np.clip((base * 0.72 + fill_a * 0.55) * base, 0.0, 1.0)
    alpha_to_ink_rgba(mask, (0, 0, 0)).save(os.path.join(OUT, "disc-fill.webp"), "WEBP", quality=88, method=6)

    # Curved wax glint arc
    ga = np.zeros((h, w), dtype=np.float32)
    gpts = [(72 + math.cos(a_) * 37, 72 + math.sin(a_) * 37) for a_ in np.linspace(math.pi * 1.12, math.pi * 1.48, 16)]
    stamp_crayon_stroke(ga, gpts, radius=4.2, density=1.1, pressure=0.88, seed=58, taper=True, tooth=tooth)
    stamp_crayon_stroke(ga, [(37, 58), (38, 60)], radius=3.5, density=1.1, pressure=0.82, seed=59, tooth=tooth)
    alpha_to_ink_rgba(ga, (0, 0, 0)).save(os.path.join(OUT, "glint.webp"), "WEBP", quality=88, method=6)


def make_scrawls():
    """Real diagonal wax-crayon highlighter swipe (mark.webp), pill scrawl (scrawl.webp) & square scrawl (scrawl-sq.webp)."""
    # 1. mark.webp (320x72 feathery horizontal highlighter swipe for tabs, headings, banners, table heads!)
    h, w = 72, 320
    tooth = paper_tooth(h, w, seed=61)
    rng = np.random.default_rng(62)
    a = np.zeros((h, w), dtype=np.float32)
    for y_row in np.linspace(18, 54, 7):
        x0 = rng.uniform(6, 22)
        x1 = w - rng.uniform(6, 22)
        pts = [(x0, y_row + rng.uniform(-3, 3)), (w * 0.34, y_row + rng.uniform(-2.5, 2.5)), (w * 0.67, y_row + rng.uniform(-2.5, 2.5)), (x1, y_row + rng.uniform(-3, 3))]
        stamp_crayon_stroke(a, pts, radius=rng.uniform(7.5, 10.5), density=0.95, pressure=rng.uniform(0.55, 0.80), seed=int(rng.integers(1000)), taper=True, tooth=tooth)
    # Soft rough tooth variation inside swipe
    tooth_cut = np.clip(0.38 + tooth * 0.92, 0.0, 1.0)
    a = np.clip(a * tooth_cut * 1.15, 0.0, 0.96)
    alpha_to_ink_rgba(a, (0, 0, 0)).save(os.path.join(OUT, "mark.webp"), "WEBP", quality=86, method=6)

    # 2. scrawl.webp (280x84 dense diagonal zig-zag wax fill for active buttons, switches, progress bars!)
    h, w = 84, 280
    tooth = paper_tooth(h, w, seed=71)
    a = np.zeros((h, w), dtype=np.float32)
    pts = []
    xs = np.linspace(14, w - 14, 28)
    for i, x in enumerate(xs):
        y = (13 + np.random.default_rng(72 + i).uniform(-4, 4)) if i % 2 == 0 else (h - 13 + np.random.default_rng(99 + i).uniform(-4, 4))
        pts.append((x, y))
    stamp_crayon_stroke(a, pts, radius=9.2, density=1.15, pressure=0.92, seed=73, tooth=tooth)
    # Fill lightly across middle horizontally too so text stays crisp
    for y_row in (28, 42, 56):
        stamp_crayon_stroke(a, [(10, y_row), (w - 10, y_row + np.random.default_rng(y_row).uniform(-2, 2))], radius=10.5, density=0.9, pressure=0.68, seed=y_row + 70, taper=True, tooth=tooth)
    tooth_cut = np.clip(0.32 + tooth * 0.98, 0.0, 1.0)
    a = np.clip(a * tooth_cut * 1.22, 0.0, 0.98)
    alpha_to_ink_rgba(a, (0, 0, 0)).save(os.path.join(OUT, "scrawl.webp"), "WEBP", quality=86, method=6)

    # 3. scrawl-sq.webp (96x96 square diagonal scribble for checkbox, radio, calendar selected day!)
    h, w = 96, 96
    tooth = paper_tooth(h, w, seed=81)
    a = np.zeros((h, w), dtype=np.float32)
    pts = []
    for i in range(11):
        t = 12 + i * 7.2
        if i % 2 == 0:
            pts.append((t, 14 + np.random.default_rng(82 + i).uniform(-5, 5)))
            pts.append((t + 4, 82 + np.random.default_rng(112 + i).uniform(-5, 5)))
        else:
            pts.append((t, 82 + np.random.default_rng(82 + i).uniform(-5, 5)))
            pts.append((t + 4, 14 + np.random.default_rng(112 + i).uniform(-5, 5)))
    stamp_crayon_stroke(a, pts, radius=8.5, density=1.15, pressure=0.95, seed=83, tooth=tooth)
    tooth_cut = np.clip(0.36 + tooth * 0.95, 0.0, 1.0)
    a = np.clip(a * tooth_cut * 1.2, 0.0, 0.98)
    alpha_to_ink_rgba(a, (0, 0, 0)).save(os.path.join(OUT, "scrawl-sq.webp"), "WEBP", quality=86, method=6)


def make_rails():
    """Tapered rough crayon slider/divider lines: rail.webp & rail-vertical.webp."""
    h, w = 36, 360
    tooth = np.clip(paper_tooth(h, w, seed=91), 0.36, 1.0)
    a = np.zeros((h, w), dtype=np.float32)
    p1 = wobble_points([(8, 18), (w - 8, 18)], amp=1.25, freq=0.13, seed=92, closed=False)
    stamp_crayon_stroke(a, p1, radius=5.6, density=1.35, pressure=0.97, seed=93, taper=True, tooth=tooth)
    p2 = wobble_points([(16, 19), (w - 16, 17)], amp=1.5, freq=0.21, seed=94, closed=False)
    stamp_crayon_stroke(a, p2, radius=3.2, density=0.85, pressure=0.62, seed=95, taper=True, tooth=tooth)
    alpha_to_ink_rgba(a, (0, 0, 0)).save(os.path.join(OUT, "rail.webp"), "WEBP", quality=88, method=6)

    alpha_v = np.rot90(a, 1)
    alpha_to_ink_rgba(alpha_v, (0, 0, 0)).save(os.path.join(OUT, "rail-vertical.webp"), "WEBP", quality=88, method=6)


def make_crayon_stick():
    """Chunky 128x288 real-media wax crayon stick (fill mask + stippled outline with wavy wrapper & Z mark!)."""
    h, w = 288, 128
    tooth = paper_tooth(h, w, seed=111)
    # Silhouette polygon matching classic tapered wax crayon
    poly = [(42, 18), (64, 10), (86, 18), (96, 68), (112, 92), (112, 266), (64, 276), (16, 266), (16, 92), (32, 68), (42, 18)]
    img_m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(img_m).polygon(poly, fill=255)
    sil = np.asarray(img_m, dtype=np.float32) / 255.0
    # Slight wax texture on fill mask
    sil_tex = np.clip(sil * (0.76 + 0.34 * tooth), 0.0, 1.0)
    alpha_to_ink_rgba(sil_tex, (0, 0, 0)).save(os.path.join(OUT, "crayon-fill.webp"), "WEBP", quality=88, method=6)

    # Stippled charcoal outline + paper wrapper bands + original "Z" mark!
    a = np.zeros((h, w), dtype=np.float32)
    stamp_crayon_stroke(a, wobble_points(poly, amp=1.35, freq=0.16, seed=112), radius=3.5, density=1.2, pressure=0.96, seed=113, tooth=tooth)
    # Wrapper stripes
    for y_band in (68, 98, 118, 224, 244):
        xl = 32 if y_band == 68 else 18
        xr = 96 if y_band == 68 else 110
        stamp_crayon_stroke(a, wobble_points([(xl, y_band), (64, y_band + 6), (xr, y_band)], amp=1.0, freq=0.22, seed=y_band, closed=False), radius=2.7, density=1.1, pressure=0.9, seed=y_band + 20, tooth=tooth)
    # Bold original tilted "Z" wrapper emblem
    z_pts = [(44, 152), (84, 147), (46, 194), (86, 190)]
    stamp_crayon_stroke(a, wobble_points(z_pts, amp=1.1, freq=0.3, seed=119, closed=False), radius=3.6, density=1.2, pressure=0.92, seed=120, tooth=tooth)
    # Label oval behind Z
    ov = wobble_points(ellipse_pts(64, 171, 31, 40, seg=36), amp=1.2, freq=0.25, seed=121)
    stamp_crayon_stroke(a, ov, radius=2.2, density=0.9, pressure=0.68, seed=122, tooth=tooth)
    alpha_to_ink_rgba(a).save(os.path.join(OUT, "crayon.webp"), "WEBP", quality=90, method=6)


def make_tape():
    """Translucent crinkled torn masking-tape strip mask (180x54)."""
    h, w = 54, 180
    tooth = paper_tooth(h, w, seed=131)
    rng = np.random.default_rng(132)
    pts = []
    # Top slightly wavy edge
    for x in np.linspace(4, w - 4, 14):
        pts.append((x, 4 + rng.uniform(-1.5, 1.5)))
    # Torn jagged right edge
    for y in np.linspace(8, h - 8, 8):
        pts.append((w - 4 - rng.uniform(0, 8), y))
    # Bottom edge
    for x in np.linspace(w - 4, 4, 14):
        pts.append((x, h - 4 + rng.uniform(-1.5, 1.5)))
    # Torn jagged left edge
    for y in np.linspace(h - 8, 8, 8):
        pts.append((4 + rng.uniform(0, 8), y))
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).polygon(pts, fill=255)
    im = im.filter(ImageFilter.GaussianBlur(0.5))
    arr = np.asarray(im, dtype=np.float32) / 255.0
    # Crinkled tape transparency variation
    a = np.clip(arr * (0.64 + 0.30 * tooth), 0.0, 0.90)
    alpha_to_ink_rgba(a, (0, 0, 0)).save(os.path.join(OUT, "tape.webp"), "WEBP", quality=86, method=6)


if __name__ == "__main__":
    make_paper()
    make_wax_overlay()
    make_frame()
    make_pill()
    make_box()
    make_switch()
    make_disc()
    make_scrawls()
    make_rails()
    make_crayon_stick()
    make_tape()
    files = sorted(f for f in os.listdir(OUT) if f.endswith(".webp"))
    tot = sum(os.path.getsize(os.path.join(OUT, f)) for f in files)
    print(f"Generated {len(files)} procedural WebP textures in {OUT} ({tot/1024:.1f} KB total):")
    for f in files:
        print(f"  {f:20s} {os.path.getsize(os.path.join(OUT, f)):6d} bytes")
