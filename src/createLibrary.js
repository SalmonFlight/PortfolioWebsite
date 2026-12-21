import {
  ACESFilmicToneMapping, AmbientLight, BoxGeometry, BufferGeometry, CanvasTexture, Color, FogExp2,
  Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, Object3D, PerspectiveCamera, PointLight, Points, Euler, PointsMaterial,
  Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';

function grainTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const index = (y * canvas.width + x) * 4;
      const grain = Math.sin(x * 1.57 + .8 * Math.sin(y * .028 + x * .13)) * 15;
      const pores = ((Math.imul(x + 17, 457) ^ Math.imul(y + 59, 829)) & 31) - 15;
      pixels.data[index] = 169 + grain + pores;
      pixels.data[index + 1] = 125 + grain + pores;
      pixels.data[index + 2] = 90 + grain + pores;
      pixels.data[index + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

const spacing = 11.3;
const angles = [0, .27, -.34, .58, -.22, -.53, .32, -.16];
const shifts = [0, .75, -.78, 1.15, -.48, .5, -1.03, .31];
const poses = new Map();

function bayPose(index) {
  if (!poses.has(index)) {
    const pattern = ((index % angles.length) + angles.length) % angles.length;
    const roll = angles[pattern];
    poses.set(index, {
      rotation: new Euler(Math.sin(index * 1.3) * .075, Math.sin(index * 1.7) * .31, roll, 'YXZ'),
      origin: new Vector3(Math.sin(index * 1.22) * 1.75, shifts[pattern], -index * spacing),
    });
  }
  return poses.get(index);
}

export function createLibrary(canvas, stopCount, onLost) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.36;
  const scene = new Scene();
  scene.background = new Color('#0d090a');
  scene.fog = new FogExp2('#160f0d', .041);
  const camera = new PerspectiveCamera(59, 1, .09, 140);
  const wood = grainTexture();
  const geometry = new BoxGeometry();
  const cabinet = new MeshStandardMaterial({ color: '#e0d4c4', map: wood, roughness: .78 });
  const covers = new MeshStandardMaterial({ roughness: .7 });
  const foil = new MeshStandardMaterial({ color: '#c5a66e', metalness: .5, roughness: .48 });
  const emissive = new MeshStandardMaterial({ color: '#f3bf82', emissive: '#ffc78c', emissiveIntensity: 1.45 });
  const groups = [[], [], [], []];
  const swatches = ['#62322a', '#373c39', '#766043', '#47382c', '#4c3940', '#29453d', '#812d22', '#41382d'];
  let seed = 782;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  let bay = 0;
  function box(group, x, y, z, w, h, d, color) {
    groups[group].push({ x, y, z, w, h, d, color, bay });
  }

  for (let i = -4; i < stopCount + 7; i++) {
    bay = i;
    const center = 0;
    for (const side of [-1, 1]) {
      const face = side * 3.15;
      for (const level of [-1, 0, 1]) {
        const base = level * 4.35 - 1.65;
        box(0, side * 4.04, base + 2.03, center, .17, 4.18, 7.85, '#48342d');
        for (const z of [center - 3.87, center, center + 3.87]) {
          box(0, side * 3.62, base + 2.04, z, 1.02, 4.24, .16, '#a5825f');
          box(0, face - side * .04, base + 2.04, z, .13, 4.28, .24, '#bd9a79');
        }
        for (let row = 0; row <= 4; row++) {
          const y = base + row * 1.02;
          box(0, side * 3.56, y, center, 1.18, .115, 7.85, '#97734e');
          box(0, face - side * .10, y - .07, center, .12, .09, 7.91, '#6a4c34');
          if (row === 4) continue;
          for (const bay of [-1, 1]) {
            let z = center + bay * 1.93 - 1.76;
            const end = z + 3.53;
            while (z < end - .11) {
              const width = Math.min(.085 + random() * .17, end - z);
              const height = .42 + random() * .47;
              const depth = .30 + random() * .34;
              const x = side * (3.55 + random() * .14);
              const color = swatches[Math.floor(random() * swatches.length)];
              box(1, x, y + .073 + height * .5, z + width * .5, depth, height, width, color);
              box(2, x - side * (depth * .5 + .006), y + height * .78, z + width * .5,
                .012, .021, width * .81);
              z += width + .012 + (random() > .9 ? .15 : 0);
            }
          }
        }
      }
    }
    // Suspended shelves span the gaps between rooms above and below the flight path.
    const high = i % 3 !== 1;
    const landing = high ? 4.55 : -3.85;
    const bridgeZ = -4.6;
    box(0, 0, landing, bridgeZ, 6.12, .19, 1.03, '#806349');
    box(0, 0, landing + .83, bridgeZ - .48, 6.12, 1.63, .11, '#4f3c30');
    for (const x of [-3, 0, 3]) {
      box(0, x, landing + .81, bridgeZ, .14, 1.65, 1.05, '#937657');
    }
    for (let x = -2.83; x < 2.8; x += .22 + random() * .12) {
      const bookHeight = .44 + random() * .56;
      box(1, x, landing + .12 + bookHeight / 2, bridgeZ, .16, bookHeight, .48,
        swatches[Math.floor(random() * swatches.length)]);
    }
    box(3, 0, landing - .115, bridgeZ + .29, 5.9, .029, .05);
    if (i === stopCount) {
      for (const edge of [-1, 1]) {
        box(0, edge * 1.78, 1.23, 1.55, 1.02, 5.2, .76, '#674a34');
        box(0, edge * 1.28, 1.23, 1.79, .14, 5.12, .24, '#b69971');
      }
      for (const edge of [-1, 1]) {
        box(0, 0, 1.23 + edge * 2.28, 1.55, 3.85, .37, .69, '#78573d');
      }
    }
    if (i >= 0 && i < stopCount) {
      const side = i % 2 === 0 ? -1 : 1;
      box(0, side * 3.00, 1.05, 0, .24, 4.45, 5.34, '#bf9c77');
      for (const y of [-1.14, 3.24]) {
        box(0, side * 2.84, y, 0, .24, .12, 5.48, '#966f4d');
      }
    }
    for (const height of [-2.17, 5.32]) {
      box(0, 0, height, center + 4.05, 7.8, .20, .27, '#5d3d29');
      box(3, 0, height + (height > 0 ? -.12 : .12), center + 4.02, 6.45, .027, .065);
    }
  }

  const stamp = new Object3D();
  const tint = new Color();
  const meshes = groups.map((items, index) => {
    const mesh = new InstancedMesh(geometry, [cabinet, covers, foil, emissive][index], items.length);
    items.forEach(({ x, y, z, w, h, d, color, bay: room }, i) => {
      const pose = bayPose(room);
      stamp.position.set(x, y, z).applyEuler(pose.rotation).add(pose.origin);
      stamp.rotation.copy(pose.rotation);
      stamp.scale.set(w, h, d);
      stamp.updateMatrix();
      mesh.setMatrixAt(i, stamp.matrix);
      if (color) mesh.setColorAt(i, tint.set(color));
    });
    scene.add(mesh);
    return mesh;
  });
  const motes = [];
  for (let i = 0; i < 700; i++) {
    motes.push((random() - .5) * 6.5, random() * 8 - 2.5,
      (3 - random() * (stopCount + 9)) * spacing);
  }
  const dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute('position', new Float32BufferAttribute(motes, 3));
  const dustMaterial = new PointsMaterial({
    color: '#e6c7a2', opacity: .31, transparent: true, size: .027, depthWrite: false,
  });
  scene.add(new Points(dustGeometry, dustMaterial));
  scene.add(new AmbientLight('#bcc3ce', .72));
  const lamps = Array.from({ length: 5 }, (_, i) => {
    const lamp = new PointLight(i % 2 ? '#ffd9aa' : '#eec092', 44, 20, 2);
    scene.add(lamp);
    return lamp;
  });
  const fill = new PointLight('#ffd6a8', 12, 12, 2);
  scene.add(fill);
  const look = new Vector3();
  const eye = new Vector3();
  const corner = new Vector3();
  const target = new Vector3();
  const gateEye = new Vector3();
  const gateLook = new Vector3();
  const up = new Vector3();
  let viewportWidth = 1;
  let viewportHeight = 1;

  function world(out, index, x, y, z) {
    const pose = bayPose(index);
    return out.set(x, y, z).applyEuler(pose.rotation).add(pose.origin);
  }
  const lost = event => { event.preventDefault(); onLost(); };
  canvas.addEventListener('webglcontextlost', lost);

  return {
    resize(width, height) {
      viewportWidth = Math.max(1, width);
      viewportHeight = Math.max(1, height);
      camera.aspect = viewportWidth / viewportHeight;
      camera.fov = width < 700 ? 69 : 57;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    draw(position, displayIndex, aspect, exit = 0) {
      const from = Math.floor(position);
      const to = from + 1;
      const blend = position - from;
      const index = Math.round(position);
      const side = index % 2 === 0 ? -1 : 1;
      const hold = exit ? Math.max(0, 1 - exit / .31) : displayIndex >= 0
        ? Math.max(0, 1 - Math.abs(position - index) / .45) : 0;
      const reading = hold * hold * (3 - 2 * hold);
      world(eye, from, 0, .92, 4.9);
      world(corner, to, 0, .92, 4.9);
      eye.lerp(corner, blend);
      const gap = Math.sin(blend * Math.PI);
      eye.y += gap * (from % 2 === 0 ? 1.08 : -.68);
      world(look, from, 0, 1.32, -5.25);
      world(corner, to, 0, 1.32, -5.25);
      look.lerp(corner, blend);
      look.x += gap * (from % 2 === 0 ? 1.6 : -1.6);
      look.y += gap * 1.3;

      const planeWidth = 4.96;
      const planeHeight = Math.min(4.12, planeWidth / Math.max(.2, aspect));
      const tangent = Math.tan(camera.fov * Math.PI / 360);
      const distance = Math.max(planeHeight / (1.45 * tangent),
        planeWidth / (1.64 * tangent * camera.aspect));
      if (reading) {
        world(target, index, side * 2.865, 1.05, 0);
        world(corner, index, side * (2.865 - distance), 1.09, 1.12);
        eye.lerp(corner, reading);
        look.lerp(target, reading);
      }
      if (exit) {
        const flight = Math.min(1, exit * 1.16);
        const approach = flight * flight * (3 - 2 * flight);
        world(gateEye, stopCount, 0, 1.23, 9.0 - approach * 9.2);
        world(gateLook, stopCount, 0, 1.23, -3.5);
        const blendToGate = Math.min(1, exit / .55);
        const steer = blendToGate * blendToGate * (3 - 2 * blendToGate);
        eye.lerp(gateEye, steer);
        look.lerp(gateLook, steer);
      }
      camera.position.copy(eye);
      world(up, from, 0, 1, 0).sub(bayPose(from).origin);
      world(corner, to, 0, 1, 0).sub(bayPose(to).origin);
      up.lerp(corner, blend);
      camera.up.set(0, 1, 0).lerp(up, .54);
      if (reading) {
        world(corner, index, 0, 1, 0).sub(bayPose(index).origin);
        camera.up.lerp(corner, reading);
      }
      if (exit) {
        world(corner, stopCount, 0, 1, 0).sub(bayPose(stopCount).origin);
        camera.up.lerp(corner, Math.min(1, exit * 1.65));
      }
      camera.lookAt(look);
      camera.rotateZ(gap * (from % 2 === 0 ? .21 : -.26) * (1 - reading));
      lamps.forEach((lamp, offset) => {
        const room = index + offset - 2;
        world(lamp.position, room, room % 2 ? -1.88 : 1.88, 2.8, 1.2);
      });
      fill.position.copy(camera.position);
      renderer.render(scene, camera);

      if (exit) {
        world(target, stopCount, 0, 1.23, 1.93);
        world(up, stopCount, 0, 0, 1).sub(bayPose(stopCount).origin);
        if (corner.copy(camera.position).sub(target).dot(up) < .36) return 'none';
        if (exit < .28) return 'polygon(50% 50%,50% 50%,50% 50%,50% 50%)';
        const points = [[-1.25, 3.31], [1.25, 3.31], [1.25, -.86], [-1.25, -.86]];
        return 'polygon(' + points.map(([x, y]) => {
          world(corner, stopCount, x, y, 1.93).project(camera);
          return ((corner.x * .5 + .5) * 100) + '% ' + ((.5 - corner.y * .5) * 100) + '%';
        }).join(',') + ')';
      }
      if (displayIndex !== index || reading < .58) return null;
      const half = planeWidth * .5;
      const top = planeHeight * .5 + 1.05;
      const bottom = 1.05 - planeHeight * .5;
      return [[top, -side * half], [top, side * half], [bottom, side * half], [bottom, -side * half]]
        .map(([y, z]) => {
          world(corner, index, side * 2.86, y, z).project(camera);
          return [(corner.x * .5 + .5) * viewportWidth, (.5 - corner.y * .5) * viewportHeight];
        });
    },
    drawExit(progress, aspect) {
      return this.draw(stopCount - 1 + Math.min(1, progress * 1.7), -1, aspect, progress);
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', lost);
      meshes.forEach(mesh => mesh.dispose());
      [cabinet, covers, foil, emissive, geometry, wood, dustGeometry, dustMaterial].forEach(resource => resource.dispose());
      renderer.dispose();
    },
  };
}
