"""Turns the PromptSuite logo (public/email/logo.png) into the spinning GIF at the top of every email.

Mail apps such as Gmail remove CSS animation, so the movement has to be an animated GIF. Outlook desktop shows
only the first frame. Gmail caches images by address: if you change the logo, save it under a new name.

Run: python scripts/make-email-logo.py   (needs Pillow)
"""
from pathlib import Path

from PIL import Image

SIZE, FRAMES = 128, 36  # shown at 64px
CARD = (12, 12, 15, 255)  # the email card colour
folder = Path(__file__).resolve().parent.parent / "public" / "email"
logo = Image.open(folder / "logo.png").convert("RGBA")


def frame(i):
    # the logo looks the same after half a turn, so half a turn makes a seamless loop
    turned = logo.rotate(-180 * i / FRAMES, resample=Image.BICUBIC)
    return Image.alpha_composite(Image.new("RGBA", logo.size, CARD), turned).resize((SIZE, SIZE), Image.LANCZOS).convert("RGB")


frames = [frame(i) for i in range(FRAMES)]
palette = frames[0].quantize(colors=128, dither=Image.Dither.NONE)
frames = [f.quantize(palette=palette, dither=Image.Dither.NONE) for f in frames]
out = folder / "logo-spin-v2.gif"
frames[0].save(out, save_all=True, append_images=frames[1:], duration=100, loop=0, optimize=True)
print(out, out.stat().st_size // 1024, "KB")
