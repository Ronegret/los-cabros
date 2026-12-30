"""Colores para reconocer zonas en la textura."""
import numpy as np
def sat(c): return (c.max(-1) - c.min(-1)) / c.max(-1).clip(1e-3)
def es_piel(c): return (c[..., 0] > .5) & (c[..., 0] > c[..., 1] * 1.12) & (c[..., 1] > c[..., 2] * 1.02) & (sat(c) > .22) & (sat(c) < .62)
def es_azul(c): return (c[..., 2] > c[..., 0] * 1.25) & (c[..., 2] > .25)
def es_blanco(c): return (sat(c) < .16) & (c.max(-1) > .62)
def es_rojo(c): return (c[..., 0] > c[..., 1] * 1.7) & (c[..., 0] > c[..., 2] * 1.5)
def oscuro(c): return c.max(-1) < .42
