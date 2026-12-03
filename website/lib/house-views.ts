import {
  Box3, Color, DirectionalLight, DoubleSide, EdgesGeometry, HemisphereLight,
  Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  OrthographicCamera, Scene, Vector3, WebGLRenderer,
} from "three";
import { MTLLoader } from "three/addons/loaders/MTLLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { finishHouse } from "./house-materials";

export type HouseViews = { dispose(): void };

const MODEL_PATH = "/models/house-10/";
// Offset the top and bottom connectors so they never share a vertical track.
const LABEL_PORTS = [.31, .31, .69, .69];
const EXAMPLE_LOCATIONS = [
  new Vector3(-.25, .48, 1.94),
  new Vector3(1.38, 1.52, 1.94),
  new Vector3(2.62, .46, .74),
  new Vector3(.3, 1.08, 1.94),
];

function makeBlueprint(original: Group, brand: Color) {
  const blueprint = original.clone();
  const surface = new MeshBasicMaterial({
    color: brand.clone().lerp(new Color("#0a1020"), .36),
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const edges = new LineBasicMaterial({ color: brand.clone().lerp(new Color("#ffffff"), .72) });
  blueprint.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.material = surface;
    object.add(new LineSegments(new EdgesGeometry(object.geometry, 27), edges));
  });
  return blueprint;
}

function view(host: HTMLElement, model: Group, isTwin: boolean) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  host.append(renderer.domElement);
  const scene = new Scene();
  scene.add(model);

  if (!isTwin) {
    scene.add(new HemisphereLight("#fff5e3", "#9d8b74", 2));
    const key = new DirectionalLight(new Color("#fff1d2"), 2.4);
    key.position.set(-5, 8, 5);
    scene.add(key);
  }

  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 100);
  const target = new Vector3(.32, 1.1, -.28);

  function draw(angle: number) {
    const aspect = host.clientWidth / Math.max(1, host.clientHeight);
    const halfHeight = Math.max(3, 4.9 / Math.max(.1, aspect));
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.position.set(target.x + Math.sin(angle) * 11, 5.65, target.z + Math.cos(angle) * 11);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  return {
    camera,
    draw,
    resize() { renderer.setSize(host.clientWidth, host.clientHeight, false); },
    dispose() {
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

export async function createHouseViews(
  originalHost: HTMLElement,
  twinHost: HTMLElement,
  diagram: HTMLElement,
  leaders: SVGSVGElement,
): Promise<HouseViews> {
  const materials = await new MTLLoader().setPath(MODEL_PATH).loadAsync("house_10.mtl");
  const original = await new OBJLoader().setPath(MODEL_PATH).setMaterials(materials).loadAsync("house_10.obj");
  // These two groups contain the standalone ground and the driveway, not the house or its terrace.
  for (const name of ["grass_platform", "ground_around_house"]) {
    original.getObjectByName(name)?.removeFromParent();
  }
  if (new Box3().setFromObject(original).isEmpty()) throw new Error("Empty house mesh");
  const brand = new Color(getComputedStyle(twinHost).getPropertyValue("--ultra").trim());
  const blueprint = makeBlueprint(original, brand);
  const disposeTextures = finishHouse(original);
  const originalView = view(originalHost, original, false);
  let twinView: ReturnType<typeof view>;
  try {
    twinView = view(twinHost, blueprint, true);
  } catch (error) {
    originalView.dispose();
    throw error;
  }

  const callouts = Array.from(diagram.querySelectorAll(".twin-callout"));
  const paths = Array.from(leaders.querySelectorAll("path"));
  const dots = Array.from(leaders.querySelectorAll("circle"));

  function drawLeaders() {
    const bounds = diagram.getBoundingClientRect();
    const canvas = twinHost.getBoundingClientRect();
    callouts.forEach((card, i) => {
      const location = EXAMPLE_LOCATIONS[i];
      if (!location) return;
      const point = location.clone().project(twinView.camera);
      const x = canvas.left - bounds.left + (point.x + 1) * canvas.width / 2;
      const y = canvas.top - bounds.top + (1 - point.y) * canvas.height / 2;
      const label = card.getBoundingClientRect();
      const startX = label.left - bounds.left + label.width * LABEL_PORTS[i];
      const startY = (i < 2 ? label.bottom : label.top) - bounds.top;
      const bendY = startY + (y - startY) * .68;
      paths[i].setAttribute("d", `M${startX} ${startY} C${startX} ${bendY} ${startX} ${y} ${x} ${y}`);
      dots[i].setAttribute("cx", String(x));
      dots[i].setAttribute("cy", String(y));
    });
  }

  function resize() {
    originalView.resize();
    twinView.resize();
    originalView.draw(.64);
    twinView.draw(.64);
    drawLeaders();
  }

  const size = new ResizeObserver(resize);
  size.observe(originalHost);
  size.observe(diagram);
  resize();

  return {
    dispose() {
      size.disconnect();
      const geometries = new Set<Mesh["geometry"]>();
      const allMaterials = new Set<LineBasicMaterial | Mesh["material"]>();
      for (const model of [original, blueprint]) {
        model.traverse((child) => {
          if (!(child instanceof Mesh || child instanceof LineSegments)) return;
          geometries.add(child.geometry);
          allMaterials.add(child.material);
        });
      }
      geometries.forEach((geometry) => geometry.dispose());
      allMaterials.forEach((material) => {
        if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
        else material.dispose();
      });
      disposeTextures();
      originalView.dispose();
      twinView.dispose();
    },
  };
}
