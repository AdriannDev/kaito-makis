"""Herramientas de esculpido: ruido, SDF a malla, coberturas sobre el maki y oclusión.

Espacio de trabajo: el maki mide 1.0 de radio y T de grosor; el eje del rollo es Z y +Y es arriba.
"""
import numpy as np
import fast_simplification
import trimesh
from skimage import measure

T = 0.92          # grosor de un corte
N_EXP = 2.7       # exponente de la superelipse: el maki prensado no es un círculo perfecto
R_NORI = 0.72     # radio exterior del alga
R_FILL = 0.685    # radio útil del relleno

rng = np.random.default_rng(11)


# ---------------------------------------------------------------- color
def hexc(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def mix(a, b, t):
    t = np.asarray(t)
    if t.ndim == 1:
        t = t[:, None]
    return a * (1 - t) + b * t


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0 + 1e-9), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- ruido
def _hash(ix, iy, iz, seed):
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263
         + iz.astype(np.int64) * 1274126177 + seed * 974634777) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    h = (h ^ (h >> 16)) & 0xFFFFFFFF
    return h / 4294967295.0


def noise(p, scale=1.0, seed=0):
    """Ruido de valor en [-1, 1]."""
    q = p * scale + 100.0
    i = np.floor(q).astype(np.int64)
    f = q - i
    u = f * f * f * (f * (f * 6 - 15) + 10)
    x, y, z = i[:, 0], i[:, 1], i[:, 2]
    ux, uy, uz = u[:, 0], u[:, 1], u[:, 2]
    r = 0
    for dx in (0, 1):
        wx = ux if dx else 1 - ux
        for dy in (0, 1):
            wy = uy if dy else 1 - uy
            for dz in (0, 1):
                wz = uz if dz else 1 - uz
                r = r + wx * wy * wz * _hash(x + dx, y + dy, z + dz, seed)
    return r * 2 - 1


def fbm(p, scale=1.0, octaves=4, seed=0):
    a, s, out, tot = 1.0, scale, 0, 0
    for o in range(octaves):
        out = out + a * noise(p, s, seed + o * 31)
        tot += a
        a *= 0.5
        s *= 2.03
    return out / tot


# ---------------------------------------------------------------- operaciones SDF
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def capsule(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb
    a, b = np.asarray(a, float), np.asarray(b, float)
    pa, ba = p - a, b - a
    h = np.clip((pa @ ba) / (ba @ ba), 0, 1)
    return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (ra * (1 - h) + rb * h)


def ellipsoid(p, c, r, rot=None):
    q = p - np.asarray(c, float)
    if rot is not None:
        q = q @ rot
    r = np.asarray(r, float)
    k0 = np.linalg.norm(q / r, axis=1)
    k1 = np.linalg.norm(q / (r * r), axis=1)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)


def rbox(p, c, half, rad, rot=None):
    q = p - np.asarray(c, float)
    if rot is not None:
        q = q @ rot
    d = np.abs(q) - (np.asarray(half, float) - rad)
    return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(axis=1), 0) - rad


def torus(p, c, R, r, rot=None):
    q = p - np.asarray(c, float)
    if rot is not None:
        q = q @ rot
    k = np.linalg.norm(q[:, [0, 2]], axis=1) - R
    return np.sqrt(k * k + q[:, 1] ** 2) - r


def rand_rot(r=rng, tilt=1.0):
    ax = r.normal(size=3)
    ax /= np.linalg.norm(ax)
    ang = r.uniform(-np.pi, np.pi) * tilt
    K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + np.sin(ang) * K + (1 - np.cos(ang)) * K @ K


def rot_y(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rot_z(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def rot_x(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


# ---------------------------------------------------------------- superelipse
def se(x, y, n=N_EXP):
    return (np.abs(x) ** n + np.abs(y) ** n) ** (1 / n)


def se_point(alpha, off=0.0, n=N_EXP, r=1.0):
    """Punto de la superficie del rollo. alpha=0 es arriba; off empuja hacia afuera."""
    sx, cy = np.sin(alpha), np.cos(alpha)
    k = r / (np.abs(sx) ** n + np.abs(cy) ** n) ** (1 / n)
    x, y = sx * k, cy * k
    nx = np.sign(x) * np.abs(x / r) ** (n - 1)
    ny = np.sign(y) * np.abs(y / r) ** (n - 1)
    ln = np.sqrt(nx * nx + ny * ny) + 1e-9
    return x + nx / ln * off, y + ny / ln * off, nx / ln, ny / ln


# ---------------------------------------------------------------- mallas
class Part:
    def __init__(self, v, f, n, c, ao=None):
        self.v = np.asarray(v, np.float32)
        self.f = np.asarray(f, np.uint32)
        self.n = np.asarray(n, np.float32)
        self.c = np.clip(np.asarray(c, np.float32), 0, 1)
        self.ao = np.ones(len(self.v), np.float32) if ao is None else ao

    def moved(self, t=(0, 0, 0), rot=None, s=1.0):
        v = self.v * s
        n = self.n
        if rot is not None:
            v = v @ rot.T
            n = n @ rot.T
        return Part(v + np.asarray(t, np.float32), self.f, n, self.c, self.ao.copy())


def join(parts):
    v, f, n, c, a, o = [], [], [], [], [], 0
    for p in parts:
        v.append(p.v); n.append(p.n); c.append(p.c); a.append(p.ao); f.append(p.f + o)
        o += len(p.v)
    return Part(np.concatenate(v), np.concatenate(f), np.concatenate(n), np.concatenate(c), np.concatenate(a))


def polygonize(sdf, lo, hi, res, color, tris=4000, chunk=400000):
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    dims = np.ceil((hi - lo) / res).astype(int) + 1
    ax = [lo[i] + np.arange(dims[i]) * res for i in range(3)]
    X, Y, Z = np.meshgrid(*ax, indexing='ij')
    P = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
    D = np.concatenate([sdf(P[i:i + chunk]) for i in range(0, len(P), chunk)]).reshape(dims)
    D = np.pad(D, 1, constant_values=1.0)
    v, f, _, _ = measure.marching_cubes(D, 0.0, spacing=(res, res, res))
    v = v + lo - res
    f = f[:, ::-1]
    if len(f) > tris:
        v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=tris, agg=4)
    v = v.astype(float)
    e = res * 0.8
    g = np.stack([sdf(v + np.eye(3)[i] * e) - sdf(v - np.eye(3)[i] * e) for i in range(3)], 1)
    n = g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
    return orient(Part(v, f, n, color(v, n)))


def orient(p):
    a, b, c = p.v[p.f[:, 0]], p.v[p.f[:, 1]], p.v[p.f[:, 2]]
    fn = np.cross(b - a, c - a)
    s = np.einsum('ij,ij->i', fn, p.n[p.f].mean(1))
    p.f[s < 0] = p.f[s < 0][:, ::-1]
    return p


def grid_faces(nu, nv, flip=False):
    i = np.arange(nu - 1)[:, None] * nv + np.arange(nv - 1)[None]
    i = i.ravel()
    q = np.stack([i, i + nv, i + nv + 1, i + 1], 1)
    f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    return f[:, ::-1] if flip else f


def grid_normals(P):
    du = np.gradient(P, axis=0)
    dv = np.gradient(P, axis=1)
    n = np.cross(du, dv)
    return n / (np.linalg.norm(n, axis=2, keepdims=True) + 1e-9)


def drape(th, color, amax=1.45, zmax=T / 2 + 0.03, nu=110, nv=64, base=0.0, cut=0.002, under=True):
    """Lámina apoyada sobre el lomo del maki: th(a, z, p) da el grosor en cada punto."""
    a = np.linspace(-amax, amax, nu)
    z = np.linspace(-zmax, zmax, nv)
    A, Z = np.meshgrid(a, z, indexing='ij')
    bx, by, _, _ = se_point(A, 0.0)
    P0 = np.stack([bx, by, Z], 2)
    H = th(A.ravel(), Z.ravel(), P0.reshape(-1, 3)).reshape(A.shape)
    x, y, nx, ny = se_point(A, base + np.maximum(H, 0))
    P = np.stack([x, y, Z], 2)
    N = grid_normals(P)
    if N[nu // 2, nv // 2, 1] < 0:
        N = -N
    V, Nn = P.reshape(-1, 3), N.reshape(-1, 3)
    F = grid_faces(nu, nv)
    keep = (H.ravel()[F] > cut).any(1)
    F = F[keep]
    C = color(A.ravel(), Z.ravel(), V, np.maximum(H.ravel(), 0))
    top = _compact(Part(V, F, Nn, C))
    parts = [orient(top)]
    if under:
        st = 3
        A2, Z2, H2 = A[::st, ::st], Z[::st, ::st], H[::st, ::st]
        x, y, nx, ny = se_point(A2, base - 0.012)
        V2 = np.stack([x, y, Z2], 2).reshape(-1, 3)
        N2 = -np.stack([nx, ny, 0 * nx], 2).reshape(-1, 3)
        F2 = grid_faces(*A2.shape)
        F2 = F2[(H2.ravel()[F2] > cut).any(1)]
        C2 = color(A2.ravel(), Z2.ravel(), V2, H2.ravel()) * 0.9
        parts.append(orient(_compact(Part(V2, F2, N2, C2))))
    return join(parts)


def _compact(p):
    used = np.unique(p.f)
    m = np.full(len(p.v), -1, np.int64)
    m[used] = np.arange(len(used))
    return Part(p.v[used], m[p.f], p.n[used], p.c[used], p.ao[used])


def tube(path, rad, sides=7, color=None, cap=True):
    path = np.asarray(path, float)
    m = len(path)
    rad = np.full(m, rad) if np.isscalar(rad) else np.asarray(rad)
    t = np.gradient(path, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
    up = np.array([0.13, 1.0, 0.21])
    b = np.cross(t, up); b /= np.linalg.norm(b, axis=1, keepdims=True) + 1e-9
    n = np.cross(b, t)
    ang = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    d = np.cos(ang)[None, :, None] * b[:, None] + np.sin(ang)[None, :, None] * n[:, None]
    V = (path[:, None] + d * rad[:, None, None]).reshape(-1, 3)
    Nn = d.reshape(-1, 3)
    F = []
    for i in range(m - 1):
        for j in range(sides):
            a0, a1 = i * sides + j, i * sides + (j + 1) % sides
            F += [[a0, a0 + sides, a1 + sides], [a0, a1 + sides, a1]]
    if cap:
        for end, i in ((0, 0), (1, m - 1)):
            V = np.vstack([V, path[i]]); Nn = np.vstack([Nn, -t[i] if end == 0 else t[i]])
            c0 = len(V) - 1
            for j in range(sides):
                F.append([c0, i * sides + j, i * sides + (j + 1) % sides])
    col = np.tile(np.asarray(color if color is not None else [1, 1, 1], float), (len(V), 1))
    return orient(Part(V, np.array(F), Nn, col))


def bake_ao(p, rays=72, dist=0.55, strength=1.0, seed=3):
    """Oclusión ambiental por vértice con trazado de rayos contra la propia pieza."""
    m = trimesh.Trimesh(p.v, p.f, process=False)
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    it = RayMeshIntersector(m)
    r = np.random.default_rng(seed)
    d = r.normal(size=(rays, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    occ = np.zeros(len(p.v)); w = np.zeros(len(p.v))
    for k in range(rays):
        c = p.n @ d[k]
        dirs = np.where(c[:, None] < 0, -d[k], d[k])
        c = np.abs(c)
        o = p.v + p.n * 0.006
        loc, idx, _ = it.intersects_location(o, dirs, multiple_hits=False)
        hit = np.zeros(len(p.v))
        if len(idx):
            L = np.linalg.norm(loc - o[idx], axis=1)
            hit[idx] = np.clip(1 - L / dist, 0, 1)
        occ += hit * c; w += c
    p.ao = np.clip(1 - strength * occ / np.maximum(w, 1e-6), 0, 1).astype(np.float32)
    return p
