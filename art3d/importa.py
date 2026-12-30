"""Carga un GLB, lo suelda, lo pone mirando a +X, pies en 0 y 3 unidades de alto. Guarda npz (v, t, uv por esquina) y textura."""
import bpy, bmesh, sys, numpy as np
src, dst, giro, alto = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); obs = [o for o in bpy.data.objects if o.type == 'MESH']; print(len(obs), [len(o.data.vertices) for o in obs])
o = obs[0]; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); me = bpy.data.meshes.new('x'); bm.to_mesh(me); M = np.array(o.matrix_world)
v = np.array([x.co for x in me.vertices]) @ M[:3, :3].T + M[:3, 3]; t = np.array([p.vertices for p in me.polygons]); uv = np.array([x.uv for x in me.uv_layers[0].data]).reshape(-1, 3, 2)
a = np.radians(giro); v = v @ np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]).T; v = v - [0, 0, v[:, 2].min()]; k = alto / v[:, 2].max(); v *= k
print(len(v), len(t), v.min(0), v.max(0)); np.savez(dst + '.npz', v=v, t=t, uv=uv)
for i in bpy.data.images:
    if i.size[0]: print(i.name, i.size[:], i.colorspace_settings.name); i.filepath_raw = f'{dst}_{i.name.replace("/", "_")}.png'; i.file_format = 'PNG'; i.save()
for m in bpy.data.materials: print(m.name, [(l.from_node.name, l.from_node.image.name if hasattr(l.from_node, 'image') and l.from_node.image else '', l.to_socket.name) for l in m.node_tree.links])
