"""Draws the pixel-art images of the homepage: the hero control room and the
circuit field behind the contact card.

Run from the repository root:

    python3 scripts/generate-hero-scene.py

Both images are drawn at a low resolution with ordered dithering and scaled 4x
with nearest-neighbour sampling, so every pixel stays crisp. They are written to
public/hero/. A fixed random seed makes the output reproducible. Requires
Pillow and NumPy; it is a design tool and does not run in the build.
"""

import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

WIDTH, HEIGHT = 296, 176
SCALE = 4
HORIZON = 98
DESK_TOP = 134
CENTER = WIDTH // 2

BAYER_4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0

SKY_STOPS = [(0.00, "#050818"), (0.35, "#0d1f5c"), (0.62, "#3a3fc0"), (0.82, "#8a45d8"), (1.00, "#f0609e")]
LINE_COLORS = ["#38bdf8", "#3b7bdd", "#8b5cf6", "#ec4899", "#5b6490"]
WINDOW_COLORS = ["#5ee7ff", "#ff7ad9", "#ffe9a8"]

random.seed(7)
np.random.seed(7)


def hex_to_rgb(value: str) -> np.ndarray:
    return np.array([int(value[i:i + 2], 16) for i in (1, 3, 5)], dtype=float)


def gradient(stops, t: np.ndarray) -> np.ndarray:
    """Interpolates a colour gradient for an array of positions in [0, 1]."""
    positions = [position for position, _ in stops]
    colours = np.array([hex_to_rgb(colour) for _, colour in stops])
    return np.stack([np.interp(t, positions, colours[:, channel]) for channel in range(3)], axis=-1)


def dither(colour: np.ndarray, levels: int = 9) -> np.ndarray:
    """Ordered dithering: each channel is rounded to a few levels using the Bayer matrix."""
    height, width = colour.shape[:2]
    threshold = np.tile(BAYER_4, (height // 4 + 1, width // 4 + 1))[:height, :width, None] - 0.5
    step = 255.0 / (levels - 1)
    return np.clip(np.round((colour + threshold * step) / step) * step, 0, 255)


def sky() -> np.ndarray:
    t = np.linspace(0, 1, HORIZON)[:, None].repeat(WIDTH, axis=1)
    colour = gradient(SKY_STOPS, t) + np.random.normal(0, 2.5, (HORIZON, WIDTH, 3))
    return dither(colour)


def glow(canvas: np.ndarray, cx: float, cy: float, radius: float, colour: str, strength: float) -> None:
    ys, xs = np.mgrid[0:canvas.shape[0], 0:canvas.shape[1]]
    distance = np.hypot(xs - cx, (ys - cy) * 1.15)
    amount = np.clip(1 - distance / radius, 0, 1)[..., None] ** 2 * strength
    canvas[:] = canvas * (1 - amount) + hex_to_rgb(colour) * amount


def build_scene() -> np.ndarray:
    canvas = np.zeros((HEIGHT, WIDTH, 3))
    canvas[:HORIZON] = sky()

    # Stars: mostly single pixels, a few small crosses.
    for _ in range(110):
        x, y = random.randrange(WIDTH), random.randrange(int(HORIZON * 0.72))
        brightness = random.choice([120, 170, 230, 255])
        canvas[y, x] = [brightness, brightness, min(255, brightness + 20)]
    for _ in range(9):
        x, y = random.randrange(4, WIDTH - 4), random.randrange(4, 50)
        for dx, dy in [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)]:
            canvas[y + dy, x + dx] = [210, 225, 255] if (dx, dy) == (0, 0) else [110, 130, 220]

    # A large orb sinking behind the skyline, behind the sculpture.
    glow_layer = canvas[:HORIZON + 4]
    glow(glow_layer, CENTER, HORIZON - 14, 78, "#e0529c", 0.55)
    glow(glow_layer, CENTER, HORIZON - 14, 46, "#ff9ad8", 0.5)
    ys, xs = np.mgrid[0:HORIZON, 0:WIDTH]
    disc = np.hypot(xs - CENTER, ys - (HORIZON - 12)) < 30
    orb = gradient([(0, "#ffb3e6"), (0.5, "#f060b0"), (1, "#a040d8")], np.clip((ys - (HORIZON - 42)) / 60, 0, 1))
    canvas[:HORIZON][disc] = dither(orb)[disc]

    # Skyline with lit windows and antennas; lower in the middle so the orb stays visible.
    x = 0
    while x < WIDTH:
        width = min(random.randint(6, 15), WIDTH - x)
        centre_distance = abs(x + width / 2 - CENTER)
        height = random.randint(10, 38) if centre_distance > 46 else random.randint(5, 14)
        top = HORIZON - height
        canvas[top:HORIZON, x:x + width] = hex_to_rgb("#0a0f2e")
        canvas[top, x:x + width] = hex_to_rgb("#1c2c78")
        for wx in range(x + 1, x + width - 1, 2):
            for wy in range(top + 2, HORIZON - 1, 3):
                if random.random() < 0.09:
                    canvas[wy, wx] = hex_to_rgb(random.choice(WINDOW_COLORS))
        if random.random() < 0.3 and height > 22:
            mast = x + width // 2
            canvas[top - 7:top, mast] = hex_to_rgb("#1c2c78")
            canvas[top - 8, mast] = hex_to_rgb("#ff4d8d")
        x += width

    # Ground with a perspective grid, glowing near the horizon.
    ground_t = np.linspace(0, 1, DESK_TOP - HORIZON)[:, None].repeat(WIDTH, axis=1)
    ground = gradient([(0, "#7a2a86"), (0.18, "#1a1c58"), (1, "#070a1e")], ground_t)
    canvas[HORIZON:DESK_TOP] = dither(ground + np.random.normal(0, 1.5, ground.shape), 10)
    image = Image.fromarray(canvas.astype(np.uint8))
    draw = ImageDraw.Draw(image)
    for k in range(1, 12):
        y = HORIZON + int(2.0 * k ** 1.6)
        if y < DESK_TOP:
            draw.line([(0, y), (WIDTH, y)], fill=(54, 84, 214))
    for i in range(-18, 19):
        bottom_x = CENTER + i * 24
        draw.line([(CENTER, HORIZON), (bottom_x, DESK_TOP)], fill=(34, 150, 230) if i % 4 == 0 else (54, 84, 214))
    # The horizon line itself glows.
    draw.line([(0, HORIZON), (WIDTH, HORIZON)], fill=(255, 140, 210))

    # Desk.
    draw.rectangle([0, DESK_TOP, WIDTH, HEIGHT], fill=(6, 7, 14))
    draw.line([(0, DESK_TOP), (WIDTH, DESK_TOP)], fill=(38, 48, 110))

    # Pedestal under the sculpture: concentric glowing rings.
    for radius_x, radius_y, colour in [(54, 9, (20, 30, 90)), (44, 7, (36, 76, 200)), (30, 4, (110, 190, 255))]:
        draw.ellipse([CENTER - radius_x, DESK_TOP + 6 - radius_y, CENTER + radius_x, DESK_TOP + 6 + radius_y], outline=colour)

    # Monitor banks on both sides, shorter towards the centre for a hint of perspective.
    for side in (-1, 1):
        for index in range(3):
            monitor_width, monitor_height = 36, (40, 33, 26)[index]
            left = 8 + index * 38 if side < 0 else WIDTH - 8 - (index + 1) * 38 + 2
            top = HEIGHT - 6 - monitor_height
            draw.rectangle([left, top, left + monitor_width, HEIGHT], fill=(18, 22, 43), outline=(42, 54, 124))
            draw.rectangle([left + 2, top + 2, left + monitor_width - 2, HEIGHT - 8], fill=(8, 16, 40))
            draw.rectangle([left + 2, top + 2, left + monitor_width - 2, top + 4], fill=(29, 63, 168))
            row = top + 7
            while row < HEIGHT - 11:
                indent = random.choice([0, 0, 3, 6])
                length = random.randint(8, monitor_width - 8 - indent)
                draw.line([(left + 4 + indent, row), (left + 4 + indent + length, row)], fill=tuple(int(v) for v in hex_to_rgb(random.choice(LINE_COLORS))))
                row += 3
            if index == 1:
                for bar in range(6):
                    bar_height = random.randint(2, 7)
                    draw.line([(left + 5 + bar * 5, HEIGHT - 10), (left + 5 + bar * 5, HEIGHT - 10 - bar_height)], fill=(56, 189, 248))
    return np.array(image)


def rough_edges(rgb: np.ndarray) -> np.ndarray:
    """Adds an alpha channel whose border is eaten into by irregular pixel bites."""
    alpha = np.full((HEIGHT, WIDTH), 255, dtype=np.uint8)

    def walk(length: int) -> list[int]:
        depth, steps = 2, []
        for _ in range(length):
            depth = int(np.clip(depth + random.choice([-1, 0, 0, 1]), 0, 4))
            steps.append(depth)
        return steps

    for x, depth in enumerate(walk(WIDTH)):
        alpha[:depth, x] = 0
        alpha[HEIGHT - depth:, x] = 0
    for y, depth in enumerate(walk(HEIGHT)):
        alpha[y, :depth] = 0
        alpha[y, WIDTH - depth:] = 0
    return np.dstack([rgb, alpha])


def circuit_field() -> np.ndarray:
    """A dithered gradient with glowing nodes joined by right-angled traces, fading out to the left."""
    width, height = 296, 112
    y, x = np.mgrid[0:height, 0:width]
    diagonal = np.clip((x / width) * 0.75 + (1 - y / height) * 0.25, 0, 1)
    colour = gradient([(0, "#1b1f7a"), (0.45, "#4b2fc4"), (0.78, "#8a45d8"), (1, "#ec4899")], diagonal)
    canvas = dither(colour + np.random.normal(0, 2, colour.shape))
    image = Image.fromarray(canvas.astype(np.uint8))
    draw = ImageDraw.Draw(image)
    nodes = [(random.randrange(90, width - 8, 6), random.randrange(8, height - 8, 6)) for _ in range(16)]
    nodes.sort()
    for (x1, y1), (x2, y2) in zip(nodes, nodes[1:]):
        trace = (255, 190, 235) if random.random() < 0.3 else (140, 200, 255)
        draw.line([(x1, y1), (x2, y1), (x2, y2)], fill=trace)
    for nx, ny in nodes:
        draw.rectangle([nx - 1, ny - 1, nx + 1, ny + 1], fill=(255, 255, 255))
        draw.rectangle([nx - 2, ny - 2, nx + 2, ny + 2], outline=(190, 220, 255))
    for _ in range(70):
        draw.point((random.randrange(width), random.randrange(height)), fill=(230, 235, 255))
    alpha = np.clip((np.arange(width) - 40) / 120, 0, 1)[None, :].repeat(height, axis=0)
    ordered = alpha > (BAYER_4[np.arange(height)[:, None] % 4, np.arange(width)[None, :] % 4])
    return np.dstack([np.array(image), (ordered * 255).astype(np.uint8)])


def save(rgba: np.ndarray, name: str) -> None:
    low_resolution = Image.fromarray(rgba, "RGBA")
    scaled = low_resolution.resize((rgba.shape[1] * SCALE, rgba.shape[0] * SCALE), Image.NEAREST)
    output = Path(__file__).resolve().parent.parent / "public" / "hero" / name
    output.parent.mkdir(parents=True, exist_ok=True)
    scaled.save(output, optimize=True)
    print(f"{output.relative_to(output.parents[2])}: {scaled.size[0]}x{scaled.size[1]}, {output.stat().st_size // 1024} KB")


def main() -> None:
    save(rough_edges(build_scene()), "control-room.png")
    save(circuit_field(), "circuit-field.png")


if __name__ == "__main__":
    main()
