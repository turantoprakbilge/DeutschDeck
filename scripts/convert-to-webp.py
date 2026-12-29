import json
import os
import sys
from pathlib import Path
from PIL import Image, ImageOps


def convert_one(src_path: str, dst_path: str, width: int, height: int, quality: int = 80) -> int:
    dst = Path(dst_path)
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src_path) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGB")
        elif im.mode == "RGBA":
            bg = Image.new("RGB", im.size, (245, 248, 250))
            bg.paste(im, mask=im.split()[-1])
            im = bg
        fitted = ImageOps.fit(
            im,
            (width, height),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )
        tmp_dst = str(dst) + ".tmp"
        fitted.save(tmp_dst, format="WEBP", quality=quality, method=6)
        os.replace(tmp_dst, dst)
    try:
        os.remove(src_path)
    except OSError:
        pass
    return dst.stat().st_size


def main() -> None:
    if len(sys.argv) == 2 and sys.argv[1] == "--daemon":
        for line in sys.stdin:
            line = line.strip()
            if not line:
                continue
            try:
                job = json.loads(line)
                size = convert_one(
                    job["src"],
                    job["dst"],
                    int(job["width"]),
                    int(job["height"]),
                    int(job.get("quality", 80)),
                )
                sys.stdout.write(json.dumps({"ok": True, "size": size}) + "\n")
            except Exception as exc:
                sys.stdout.write(json.dumps({"ok": False, "error": str(exc)}) + "\n")
            sys.stdout.flush()
        return

    if len(sys.argv) < 5:
        print("Usage: convert-to-webp.py <src> <dst> <width> <height> [quality]", file=sys.stderr)
        sys.exit(2)

    size = convert_one(
        sys.argv[1],
        sys.argv[2],
        int(sys.argv[3]),
        int(sys.argv[4]),
        int(sys.argv[5]) if len(sys.argv) > 5 else 80,
    )
    print(json.dumps({"ok": True, "size": size}))


if __name__ == "__main__":
    main()
