"""Draws the images of the homepage hero.

Run from the repository root:

    python3 scripts/generate-hero-scene.py

It writes two files to public/hero/:

- control-room.webp: a grainy, pixelated scene of an analyst seen from behind at a
  bank of monitors, looking out over a field of antenna masts under a flat sky,
  with ragged edges, like a photograph reduced to a few thousand pixels;
- stane-wordmark.png: the word "stane" in a chunky 5x7 pixel font.

Both are drawn at a low resolution and scaled with nearest-neighbour sampling so
every pixel stays crisp. A fixed random seed makes the output reproducible.
Requires Pillow and NumPy; it is a design tool and does not run in the build.
"""

import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

WIDTH, HEIGHT = 400, 230
SCALE = 3
HORIZON = 116
GROUND_BOTTOM = 184
VANISH_X = 206

random.seed(11)
np.random.seed(11)


def rgb(value: str) -> tuple[int, int, int]:
    return tuple(int(value[i:i + 2], 16) for i in (1, 3, 5))


def noise_field(scale: int, seed: int) -> np.ndarray:
    """Smooth random values in [0, 1], used to scatter patches over the ground."""
    rng = np.random.default_rng(seed)
    small = (rng.random((HEIGHT // scale + 2, WIDTH // scale + 2)) * 255).astype(np.uint8)
    image = Image.fromarray(small).resize((WIDTH, HEIGHT), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.5))
    return np.asarray(image, dtype=float) / 255.0


def sky(canvas: np.ndarray) -> None:
    top, bottom = np.array(rgb("#5b8a92")), np.array(rgb("#80a9ae"))
    for y in range(HORIZON):
        canvas[y] = top + (bottom - top) * (y / HORIZON) ** 1.4


def ground(canvas: np.ndarray) -> None:
    patches = noise_field(7, 3)
    fine = noise_field(3, 9)
    sand, olive, haze = np.array(rgb("#bdb08c")), np.array(rgb("#8c8d60")), np.array(rgb("#8db4b6"))
    for y in range(HORIZON, GROUND_BOTTOM):
        depth = (y - HORIZON) / (GROUND_BOTTOM - HORIZON)
        for x in range(WIDTH):
            mix = np.clip((patches[y, x] - 0.5) * 3, 0, 1) * 0.75
            colour = (sand * (1 - mix) + olive * mix) * (0.85 + 0.3 * fine[y, x]) * (0.8 + 0.25 * depth)
            fade = (1 - depth) ** 2 * 0.45
            canvas[y, x] = colour * (1 - fade) + haze * fade


def runway(draw: ImageDraw.ImageDraw) -> None:
    bottom_left, bottom_right = 112, 304
    draw.polygon([(VANISH_X - 2, HORIZON), (VANISH_X + 2, HORIZON), (bottom_right, GROUND_BOTTOM), (bottom_left, GROUND_BOTTOM)], fill=rgb("#8e8678"))
    # Dashed centre line and edge lights, larger towards the viewer.
    for step in range(1, 14):
        depth = step / 14
        y = HORIZON + int((GROUND_BOTTOM - HORIZON) * depth ** 1.6)
        if step % 2:
            draw.rectangle([VANISH_X - 1 + int(depth * 2), y, VANISH_X + 1 + int(depth * 3), y + max(1, int(depth * 5))], fill=rgb("#e9e4d8"))
        left_x = VANISH_X - 2 - (VANISH_X - 2 - bottom_left) * depth ** 1.6
        right_x = VANISH_X + 2 + (bottom_right - VANISH_X - 2) * depth ** 1.6
        for edge_x in (left_x, right_x):
            draw.rectangle([int(edge_x), y, int(edge_x) + (1 if depth < 0.5 else 2), y + 1], fill=rgb("#ffe9a8"))


def horizon_speckle(canvas: np.ndarray) -> None:
    """The scattered blue pixels along the horizon, like distant water and rooftops."""
    for x in range(WIDTH):
        for y in range(HORIZON - 3, HORIZON + 4):
            if random.random() < (0.62 if HORIZON - 1 <= y <= HORIZON + 1 else 0.25):
                canvas[y, x] = np.array(rgb(random.choice(["#2f72ee", "#2a5fd0", "#3d86ff", "#1d4aa8"])))


def masts(draw: ImageDraw.ImageDraw) -> None:
    for x, height in [(52, 30), (96, 22), (322, 24), (352, 32)]:
        top = HORIZON - height
        draw.rectangle([x, top, x + 1, HORIZON + 14], fill=rgb("#cfd3d4"))
        draw.rectangle([x - 3, top, x + 4, top + 1], fill=rgb("#e8ecec"))
        draw.point((x - 3, top - 1), fill=rgb("#ffd966"))
        draw.point((x + 4, top - 1), fill=rgb("#ffd966"))


def tower(canvas: np.ndarray, draw: ImageDraw.ImageDraw) -> None:
    draw.rectangle([366, HORIZON - 44, 380, HORIZON + 6], fill=rgb("#c9cfd3"))
    draw.rectangle([362, HORIZON - 52, 384, HORIZON - 40], fill=rgb("#aeb7bd"))
    draw.rectangle([363, HORIZON - 50, 383, HORIZON - 44], fill=rgb("#2f78f0"))
    draw.rectangle([372, HORIZON - 62, 373, HORIZON - 52], fill=rgb("#cfd3d4"))
    for x in range(330, 398):
        for y in range(HORIZON, HORIZON + 8):
            if random.random() < 0.5:
                canvas[y, x] = np.array(rgb(random.choice(["#dfe7ee", "#3a86ff", "#9db6cf"])))


def drone(draw: ImageDraw.ImageDraw) -> None:
    x, y = 74, 58
    draw.rectangle([x, y, x + 8, y + 2], fill=rgb("#1d2733"))
    draw.rectangle([x + 3, y + 3, x + 5, y + 4], fill=rgb("#10161d"))
    for dx in (-4, 12):
        draw.line([(x + dx, y - 1), (x + dx + 4, y - 1)], fill=rgb("#37424f"))
        draw.line([(x + dx + 2, y - 1), (x + dx + 2, y + 1)], fill=rgb("#37424f"))
    draw.point((x + 4, y + 5), fill=rgb("#ff5a5a"))


def monitors(draw: ImageDraw.ImageDraw) -> None:
    draw.rectangle([0, GROUND_BOTTOM, WIDTH, HEIGHT], fill=rgb("#0d0e11"))
    draw.line([(0, GROUND_BOTTOM), (WIDTH, GROUND_BOTTOM)], fill=rgb("#2d6cf0"))
    panels = [(2, 62, 190), (64, 130, 187), (132, 180, 190), (222, 270, 190), (272, 338, 187), (340, 399, 190)]
    for left, right, top in panels:
        draw.rectangle([left, top, right, HEIGHT], fill=rgb("#1b1d22"), outline=rgb("#07080a"))
        draw.rectangle([left + 2, top + 2, right - 2, HEIGHT], fill=rgb("#101216"))
        draw.rectangle([left + 2, top + 2, right - 2, top + 5], fill=rgb("#1f2a44"))
        y = top + 9
        while y < HEIGHT - 3:
            x = left + 4 + random.choice([0, 0, 4, 8])
            while x < right - 6:
                length = random.randint(3, 22)
                colour = random.choices(["#4f8dff", "#dfe6f2", "#6a7280", "#2f6fe0"], weights=[55, 15, 20, 10])[0]
                draw.line([(x, y), (min(x + length, right - 4), y)], fill=rgb(colour))
                x += length + random.randint(2, 7)
            y += 3


def analyst(draw: ImageDraw.ImageDraw) -> None:
    """A person seen from behind, in front of the central monitors."""
    draw.rounded_rectangle([188, 176, 232, HEIGHT + 20], radius=8, fill=rgb("#14161b"))
    draw.polygon([(172, HEIGHT), (178, 204), (192, 195), (210, 191), (228, 195), (242, 204), (248, HEIGHT)], fill=rgb("#0b0d12"))
    draw.polygon([(172, HEIGHT), (178, 204), (192, 195), (198, 198), (186, 210), (184, HEIGHT)], fill=rgb("#151a24"))
    draw.rectangle([203, 188, 216, 192], fill=rgb("#d9d6cf"))
    draw.ellipse([194, 158, 224, 192], fill=rgb("#33261f"))
    for _ in range(90):
        hx, hy = random.randint(196, 222), random.randint(160, 184)
        if (hx - 209) ** 2 / 14 ** 2 + (hy - 175) ** 2 / 16 ** 2 < 1:
            draw.point((hx, hy), fill=rgb(random.choice(["#4a372e", "#251a15", "#5a4337"])))
    draw.rectangle([192, 176, 193, 180], fill=rgb("#b98466"))
    draw.rectangle([225, 176, 226, 180], fill=rgb("#b98466"))


def rough_alpha() -> np.ndarray:
    """An alpha mask whose edges are eaten into by irregular bites."""
    alpha = np.full((HEIGHT, WIDTH), 255, dtype=np.uint8)

    def walk(length: int, limit: int, volatility: float) -> list[int]:
        depth, steps = limit // 2, []
        for _ in range(length):
            if random.random() < volatility:
                depth += random.choice([-3, -2, -1, 1, 2, 3])
            steps.append(int(np.clip(depth, 0, limit)))
        return steps

    for x, depth in enumerate(walk(WIDTH, 5, 0.35)):
        alpha[:depth, x] = 0
    for y, depth in enumerate(walk(HEIGHT, 9, 0.25)):
        alpha[y, :depth] = 0
    for y, depth in enumerate(walk(HEIGHT, 9, 0.25)):
        alpha[y, WIDTH - depth:] = 0
    for x, depth in enumerate(walk(WIDTH, 4, 0.3)):
        alpha[HEIGHT - depth:, x] = 0
    return alpha


def control_room() -> np.ndarray:
    canvas = np.zeros((HEIGHT, WIDTH, 3))
    sky(canvas)
    ground(canvas)
    horizon_speckle(canvas)
    image = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(image)
    runway(draw)
    masts(draw)
    drone(draw)
    canvas = np.asarray(image, dtype=float).copy()
    tower(canvas, draw)
    image = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(image)
    monitors(draw)
    analyst(draw)
    grainy = np.asarray(image, dtype=float) + np.random.normal(0, 5.5, (HEIGHT, WIDTH, 3))
    return np.dstack([np.clip(grainy, 0, 255).astype(np.uint8), rough_alpha()])


GLYPHS = {
    "s": [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    "t": [".#...", ".#...", "####.", ".#...", ".#...", ".#..#", "..##."],
    "a": [".....", ".....", ".###.", "....#", ".####", "#...#", ".####"],
    "n": [".....", ".....", "####.", "#...#", "#...#", "#...#", "#...#"],
    "e": [".....", ".....", ".###.", "#...#", "#####", "#....", ".###."],
}


def wordmark(text: str = "stane", scale: int = 7) -> Image.Image:
    spacing = 1
    width = len(text) * (5 + spacing) - spacing
    image = Image.new("RGBA", (width, 7), (0, 0, 0, 0))
    for index, letter in enumerate(text):
        for row, pattern in enumerate(GLYPHS[letter]):
            for column, cell in enumerate(pattern):
                if cell == "#":
                    image.putpixel((index * (5 + spacing) + column, row), (255, 255, 255, 255))
    return image.resize((width * scale, 7 * scale), Image.NEAREST)


def save(image: Image.Image, name: str) -> None:
    output = Path(__file__).resolve().parent.parent / "public" / "hero" / name
    output.parent.mkdir(parents=True, exist_ok=True)
    if output.suffix == ".webp":
        image.save(output, quality=84, method=6)
    else:
        image.save(output, optimize=True)
    print(f"{output.relative_to(output.parents[2])}: {image.size[0]}x{image.size[1]}, {output.stat().st_size // 1024} KB")


def main() -> None:
    scene = Image.fromarray(control_room(), "RGBA")
    save(scene.resize((WIDTH * SCALE, HEIGHT * SCALE), Image.NEAREST), "control-room.webp")
    save(wordmark(), "stane-wordmark.png")


if __name__ == "__main__":
    main()
