BALAI = {ORANGE_F[:3], ROUGE_F[:3], ORANGE[:3], JAUNE[:3], ROUGE[:3]}
def balai(assis):
    """Le balai du vol sur place : les composantes de couleur bois ou paille qui descendent au bas de la robe."""
    bleus = [y for y in range(H) for x in range(W) if assis.getpixel((x, y))[3] and assis.getpixel((x, y))[:3] in ROBE]
    bas_robe = max(bleus)
    vu = set(); garde = set()
    for y in range(H):
        for x in range(W):
            c = assis.getpixel((x, y))
            if c[3] and c[:3] in BALAI and (x, y) not in vu:
                pile = [(x, y)]; vu.add((x, y)); comp = []
                while pile:
                    q = pile.pop(); comp.append(q)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            r = (q[0] + dx, q[1] + dy)
                            if 0 <= r[0] < W and 0 <= r[1] < H and r not in vu:
                                cc = assis.getpixel(r)
                                if cc[3] and cc[:3] in BALAI:
                                    vu.add(r); pile.append(r)
                if max(q[1] for q in comp) >= bas_robe - 2:
                    garde.update(comp)
    p = vide()
    for (x, y) in garde:
        p.putpixel((x, y), assis.getpixel((x, y)))
    # son contour : les pixels sombres qui le touchent sans toucher la robe ni la fourrure
    for y in range(H):
        for x in range(W):
            c = assis.getpixel((x, y))
            if c[3] and c[:3] in (NOIR[:3], GRIS[:3]) and any((x + dx, y + dy) in garde for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                voisins = [assis.getpixel((x + dx, y + dy)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < W and 0 <= y + dy < H]
                if not any(v[3] and (v[:3] in ROBE or v[:3] in (BLANC[:3], BLANC_G[:3])) for v in voisins):
                    p.putpixel((x, y), c)
    return p
