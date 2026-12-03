import {
  CanvasTexture, Color, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace,
  type Group,
} from "three";

type Surface = "roof" | "plaster" | "wood" | "stone" | "glass";

function surfaceTexture(surface: Surface) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let seed = 43;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  if (surface === "glass") {
    const reflection = ctx.createLinearGradient(0, 0, size, size);
    reflection.addColorStop(0, "#e1ebeb");
    reflection.addColorStop(.33, "#7b9aa6");
    reflection.addColorStop(.54, "#526b74");
    reflection.addColorStop(.58, "#a9b9ac");
    reflection.addColorStop(1, "#47595a");
    ctx.fillStyle = reflection;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.fillStyle = { roof: "#864635", plaster: "#e8d7b6", wood: "#916145", stone: "#a39786" }[surface];
    ctx.fillRect(0, 0, size, size);
    if (surface === "roof" || surface === "stone") {
      const row = surface === "roof" ? 16 : 32;
      const column = surface === "roof" ? 32 : 64;
      for (let y = 0; y < size; y += row) {
        const offset = (y / row) % 2 ? column / 2 : 0;
        for (let x = -offset; x < size; x += column) {
          ctx.fillStyle = noise() > .5 ? `rgba(232,198,160,${noise() * .24})` : `rgba(31,20,16,${noise() * .18})`;
          ctx.fillRect(x, y, column - 1, row - 1);
          ctx.fillStyle = surface === "roof" ? "rgba(54,24,17,.6)" : "rgba(76,65,56,.5)";
          ctx.fillRect(x, y, 1, row);
          ctx.fillRect(x, y, column, 1);
          ctx.fillStyle = "rgba(241,223,194,.26)";
          ctx.fillRect(x + 1, y + 1, column - 2, 1);
        }
      }
    }
    if (surface === "wood") {
      for (let i = 0; i < 460; i++) {
        const x = noise() * size;
        const y = noise() * size;
        ctx.fillStyle = i % 2 ? "rgba(56,29,18,.22)" : "rgba(224,167,119,.20)";
        ctx.fillRect(x, y, 12 + noise() * 110, 1);
      }
    }
    for (let i = 0; i < 9500; i++) {
      ctx.fillStyle = i % 2 ? "rgba(255,244,221,.11)" : "rgba(49,34,26,.1)";
      ctx.fillRect(noise() * size, noise() * size, 1 + noise() * 2, 1);
    }
  }

  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

export function finishHouse(model: Group) {
  const textureCache = new Map<Surface, CanvasTexture | null>();
  const materials = new Map<string, MeshStandardMaterial>();
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const recolor = (previous: MeshStandardMaterial) => {
      const name = previous.name.toLowerCase();
      const saved = materials.get(name);
      if (saved) return saved;
      let surface: Surface | undefined;
      if (name.includes("roof")) surface = "roof";
      else if (name.includes("plaster")) surface = "plaster";
      else if (name.includes("glass")) surface = "glass";
      else if (name.includes("wood")) surface = "wood";
      else if (/brick|curb|plate/.test(name)) surface = "stone";
      if (surface && !textureCache.has(surface)) textureCache.set(surface, surfaceTexture(surface));
      const map = surface ? textureCache.get(surface) : null;
      const color = map ? "#ffffff" : name.includes("metal") ? "#45443b" : "#b5a28a";
      const material = new MeshStandardMaterial({
        name: previous.name,
        color: new Color(color),
        map,
        roughness: surface === "glass" ? .19 : .85,
        metalness: name.includes("metal") ? .22 : .02,
      });
      if (map && surface !== "glass") {
        material.bumpMap = map;
        material.bumpScale = surface === "roof" ? .031 : .012;
      }
      materials.set(name, material);
      return material;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(recolor)
      : recolor(object.material);
  });
  return () => textureCache.forEach((map) => map?.dispose());
}
