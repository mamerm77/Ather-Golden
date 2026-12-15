#!/usr/bin/env python3
"""Materialize binary assets that are not stored as binaries in git.

The GitHub connector used to push this repo cannot upload binary files, so
cover JPGs and the KFGQPC font never reached GitHub (verified 2026-12-15:
zero .jpg/.ttf in the remote tree). Covers already exist as base64 data URIs
in react-native/src/components/coverData.ts; the font is stored as
assets/UthmanicHafs.ttf.b64. CI runs this before native builds so
R.drawable.cover / cover_tall, R.font.uthmanic_hafs, the iOS QuranCover /
QuranCoverTall imagesets and UIAppFonts all resolve.
"""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def write(rel: str, data: bytes) -> None:
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    if p.exists() and p.read_bytes() == data:
        print(f"ok (unchanged) {rel} {len(data)} bytes")
        return
    p.write_bytes(data)
    print(f"wrote {rel} {len(data)} bytes")


def main() -> int:
    cover_ts = (ROOT / "react-native/src/components/coverData.ts").read_text()
    covers = {}
    for name in ("COVER_URI", "COVER_TALL_URI"):
        m = re.search(name + r"\s*=\s*'data:image/jpeg;base64,([A-Za-z0-9+/=]+)'", cover_ts)
        if not m:
            print(f"ERROR: {name} not found in coverData.ts", file=sys.stderr)
            return 1
        covers[name] = base64.b64decode(m.group(1))

    font = base64.b64decode((ROOT / "assets/UthmanicHafs.ttf.b64").read_text())
    if font[:4] not in (b"\x00\x01\x00\x00", b"OTTO", b"true"):
        print("ERROR: decoded font is not a TTF/OTF", file=sys.stderr)
        return 1
    for name, data in covers.items():
        if data[:3] != b"\xff\xd8\xff":
            print(f"ERROR: {name} is not a JPEG", file=sys.stderr)
            return 1

    # Android resources (R.drawable.cover / cover_tall, R.font.uthmanic_hafs)
    write("native/android/app/src/main/res/drawable-nodpi/cover.jpg", covers["COVER_URI"])
    write("native/android/app/src/main/res/drawable-nodpi/cover_tall.jpg", covers["COVER_TALL_URI"])
    write("native/android/app/src/main/res/font/uthmanic_hafs.ttf", font)
    # iOS asset catalog + UIAppFonts
    write("native/ios/AtharGolden/Resources/Assets.xcassets/QuranCover.imageset/cover.jpg", covers["COVER_URI"])
    write("native/ios/AtharGolden/Resources/Assets.xcassets/QuranCoverTall.imageset/cover-tall.jpg", covers["COVER_TALL_URI"])
    write("native/ios/AtharGolden/Resources/Fonts/UthmanicHafs.ttf", font)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
