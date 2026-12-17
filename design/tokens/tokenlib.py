#!/usr/bin/env python3
"""Shared helpers for the design token pipeline."""
import re


def solid(value, fallback='#000000'):
    """Collapse a CSS gradient / rgba() token to an opaque #rrggbb anchor colour.

    Mobile targets (SwiftUI, Compose, Flutter) cannot consume a CSS gradient in a
    single Color value, so every theme also carries a solid fallback.
    """
    if not value:
        return fallback
    v = value.strip()
    if v.startswith('#'):
        return v
    m = re.search(r'rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)', v)
    if m:
        r, g, b = (int(float(m.group(i))) for i in (1, 2, 3))
        return '#%02X%02X%02X' % (r, g, b)
    m = re.search(r'linear-gradient\([^,]*,\s*(#[0-9A-Fa-f]{3,8})', v)
    if m:
        return m.group(1)
    m = re.search(r'(#[0-9A-Fa-f]{3,8})', v)
    return m.group(1) if m else fallback
