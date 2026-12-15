import { shopfront, streetFurniture } from './street'
import * as T from 'three'
import { wetGround } from './surface'

const signs = [
  ['金龍酒家', '#ff3954'], ['旺角', '#14ffda'], ['星光夜總會', '#ff50bd'],
  ['茶餐廳', '#ff9238'], ['香港冰室', '#28ccff'], ['海鮮', '#ff385c'],
  ['霓虹燈飾', '#29efc0'], ['電器行', '#ffce5a'], ['美都餐室', '#ff416d'],
  ['戲院', '#9d79ff'], ['通菜街', '#2ad5ff'], ['大排檔', '#ff6438']
]
export const signText = signs.map(([title]) => title).join('')

function paint(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'))
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function signMap(text, color) {
  return paint(192, 768, ctx => {
    ctx.fillStyle = '#110e20'
    ctx.fillRect(0, 0, 192, 768)
    ctx.shadowColor = color
    ctx.strokeStyle = color
    ctx.lineWidth = 6
    ctx.shadowBlur = 19
    ctx.strokeRect(10, 10, 172, 748)
    ctx.font = '700 136px "Noto Sans HK"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const spacing = Math.min(170, 700 / text.length)
    Array.from(text).forEach((char, i) => {
      const y = 378 + (i - (text.length - 1) / 2) * spacing
      ctx.fillStyle = color
      ctx.fillText(char, 96, y)
      ctx.fillText(char, 96, y)
      ctx.shadowBlur = 4
      ctx.strokeStyle = '#ffe9cd'
      ctx.lineWidth = 1.8
      ctx.strokeText(char, 96, y)
      ctx.shadowBlur = 19
    })
  })
}

function facade(random, style) {
  return paint(512, 1024, ctx => {
    ctx.fillStyle = ['#111f39','#17192d','#091a2a','#30273a'][style]
    ctx.fillRect(0, 0, 512, 1024)
    const columns = [16, 10, 24, 8][style]
    const width = 512 / columns
    for (let y = 0; y < 1024; y += 32) {
      const office = random() > .82
      ctx.fillStyle = '#080f20'
      ctx.fillRect(0, y, 512, 4)
      for (let x = 0; x < 511; x += width) {
        const lit = random() > (office ? .15 : .72)
        ctx.fillStyle = lit ? (random() < .36 ? '#ffca89' : '#a6dfff') : '#0b1022'
        ctx.globalAlpha = lit ? .36 + random() * .64 : .8
        ctx.fillRect(x + 3, y + 5, width - 5, 21)
        ctx.fillStyle = '#131827'
        ctx.fillRect(x + 4, y + 6, width - 6, random() * 12)
        ctx.fillRect(x + width * .53, y + 5, 2, 21)
        ctx.globalAlpha = 1
      }
    }
  })
}

export function buildCity() {
  let seed = 371
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const compact = window.innerWidth < 760
  const scene = new T.Scene()
  scene.background = new T.Color('#132440')
  scene.fog = new T.FogExp2('#29466d', .0031)
  const ground = wetGround(compact)
  scene.add(ground)

  const sky = new T.Mesh(new T.SphereGeometry(740, 48, 32), new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: `varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `varying vec3 ray;
      void main() {
        vec3 d = normalize(ray);
        vec3 hue = mix(vec3(.127,.093,.23),vec3(.002,.008,.033),smoothstep(0.,.47,d.y));
        float moon = length(d-normalize(vec3(.54,.34,-1.)));
        hue += vec3(.3,.54,.81)*(.014/(moon+.007)+1.-smoothstep(.026,.027,moon));
        gl_FragColor = vec4(hue,1.);
        #include <colorspace_fragment>
      }`
  }))
  scene.add(sky)

  // Batch identical geometry and materials. Each batch submits one draw per pass.
  const cube = new T.BoxGeometry()
  const plane = new T.PlaneGeometry()
  const batches = new Map()
  const transform = new T.Object3D()
  function add(material, x, y, z, w, h, depth, color = 'white', tilt = 0, yaw = 0) {
    if (!batches.has(material)) batches.set(material, { geometry: depth ? cube : plane, items: [] })
    transform.position.set(x, y, z)
    transform.scale.set(w, h, depth || 1)
    transform.rotation.set(0, yaw, tilt)
    transform.updateMatrix()
    batches.get(material).items.push([transform.matrix.clone(), new T.Color(color)])
  }
  const plain = new T.MeshBasicMaterial()
  const windows = Array.from({length: 4}, (_, i) => new T.MeshBasicMaterial({ map: facade(random, i) }))
  const neon = signs.map(([text, color]) => new T.MeshBasicMaterial({map: signMap(text, color)}))
  const stores = signs.map(([text, color]) => shopfront(paint, text, color, random))
  const glow = new T.MeshBasicMaterial({
    map: paint(128, 128, ctx => {
      const halo = ctx.createRadialGradient(64,64,0,64,64,64)
      halo.addColorStop(0, '#ffffff90')
      halo.addColorStop(.35, '#ffffff32')
      halo.addColorStop(1, '#ffffff00')
      ctx.fillStyle = halo
      ctx.fillRect(0,0,128,128)
    }),
    transparent: true, blending: T.AdditiveBlending, depthWrite: false
  })

  function tower(x, z, w, h, style) {
    add(windows[style], x, h/2, z, w, h, w)
    add(plain, x, h+.6, z, w*.71, 1.2, w*.65, '#162038')
    const light = ['#67deff','#ff4279','#49ffe3','#ffad57'][style]
    add(plain, x, h, z+w/2, w, .52, .35, light)
    add(glow, x, h, z+w/2+.3, w*2, 5, 0, light)
    if (h > 52) {
      add(plain, x, h+4, z, .36, 8, .36, '#829eb7')
      add(plain, x, h+8, z, .6, .6, .6, '#ff5267')
      add(glow, x, h+8, z+.5, 5, 5, 0, '#ff3246')
    }
  }
  for (let row = 0; row < 12; row++) {
    for (let i = -19; i <= 19; i++) {
      if (Math.abs(i) < 2) continue
      const x = i*24 + random()*5
      const z = 29 - row*25
      const height = 12 + random()**2 * (row === 0 ? 28 : 88)
      tower(x, z, 13 + random()*9, height, (row + Math.abs(i)) % 4)
    }
  }
  for (let i = -2; i <= 2; i++) tower(i*24, -276, 21, 41+random()*75, 0)

  // A double-decker ferry crossing the illuminated waterline.
  add(plain, 44, 1.1, 84, 23, 2, 5, '#17443f')
  add(plain, 44, 3, 84, 20, 2, 4, '#aaad99')
  add(plain, 44, 4.3, 84, 22, .5, 5, '#153433')
  add(plain, 44, 5, 84, 5, 1.25, 3, '#fff4d1')
  for (let i = -8; i <= 8; i++) {
    add(plain, 44+i, 3, 86.05, .67, 1.14, .1, '#ffcf78')
    add(glow, 44+i, 3, 86.3, 3, 3, 0, '#e9852f')
  }
  // Stepped crowns and luminous diagonal bracing on the waterfront.
  for (const side of [-1, 1]) {
    const x = side * 26
    const height = side === 1 ? 101 : 78
    tower(x, 25, 21, height, 2)
    for (let i = 0; i < 4; i++) {
      add(windows[0], x, height + i*3, 25, 19-i*3, 3, 18-i*3)
      add(plain, x, height + i*3+1.5, 25, 19-i*3, .4, 18-i*3, '#66faff')
      if (side < 0) {
        for (const slope of [-1, 1])
          add(plain, x, 10+i*19, 35.7, .42, 27, .35, '#b2efff', slope*.81)
      }
    }
    for (const edge of [-10, 10])
      add(plain, x+edge, height/2, 35.65, .37, height, .35, '#a4e8ff')
    add(plain, side*152, .6, 43, 288, 1.2, 4, '#182738')
    for (let i = 0; i < 75; i++) {
      const lamp = side*(9+i*4)
      add(plain, lamp, 2, 44, .6, .6, .6, '#ffdf9c')
      add(glow, lamp, 2, 44.5, 7, 7, 0, '#ff9938')
    }
  }

  streetFurniture(add, plain, glow)
  for (let block = 0; block < 22; block++) {
    for (const side of [-1, 1]) {
      const z = 5 - block*11 + side*2.2
      const h = 26 + random()*39
      const index = (block*5 + (side > 0 ? 3 : 0)) % signs.length
      const tint = signs[index][1]
      add(windows[block%2 ? 3 : 1], side*17, h/2, z, 14, h, 10.8)
      add(plain, side*8, .125, z, 4, .25, 11, '#273043')
      add(plain, side*6, .18, z, .12, .15, 11, '#89929c')
      add(plain, side*5.52, .013, z, .1, .02, 11, '#efb74e')
      add(plain, side*5.28, .013, z, .1, .02, 11, '#efb74e')
      add(plain, side*9.85, 2.15, z, .4, 4, 10.7, '#152437')
      add(stores[index], side*9.6, 3.27, z, 10.65, 6, 0, 'white', 0, -side*Math.PI/2)
      add(plain, side*8.7, 4.32, z, 2.9, .19, 10.8, '#111726')
      add(plain, side*7.2, 4.2, z, .12, .09, 10.6, tint)
      for (let fixture = -4; fixture < 5; fixture+=2) {
        add(plain, side*8.4, 4.18, z+fixture, 1.15, .07, .14, '#ffe8bd')
        add(plain, side*9.3, 2.2, z+fixture, .24, 4.1, .19, '#231d2d')
      }
      for (let y = 7; y < h; y += 3.8) {
        add(plain, side*9.7, y, z, .85, .22, 10.6, '#111823')
        add(plain, side*9.45, y+.6, z-3, 1.1, .8, 1.4, '#435065')
      }
      const signHeight = 6 + random()*5
      const center = 5 + signHeight/2 + random()*5
      add(plain, side*8, center, z, 3.9, .17, .17, '#65758a')
      add(plain, side*7, center, z, 2.7, signHeight+.2, .4, '#160f1e')
      add(neon[index], side*7, center, z+.23, 2.6, signHeight, 0)
      add(glow, side*7, center, z+.35, 11, signHeight*2, 0, tint)
      add(glow, side*8.5, 4, z+1, 10, 9, 0, tint)
      if (block%2 === 0) {
        add(plain, side*6.35, 3.1, z+3, .13, 6, .13, '#516272')
        add(plain, side*5.55, 6.1, z+3, 1.7, .15, .35, '#fff5ce')
        add(glow, side*5, 6, z+3.3, 6, 5, 0, '#ffb85c')
      }
    }
    add(plain, 0, .01, 5-block*11, .15, .015, 4.4, '#bed7e1')
  }
  for (let x = -4; x <= 4; x++)
    add(plain, x*1.12, .012, -164, .65, .02, 4, '#f9ba55')

  for (const [material, {geometry, items}] of batches) {
    const mesh = new T.InstancedMesh(geometry, material, items.length)
    items.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    scene.add(mesh)
  }
  const drops = []
  for (let i = 0; i < (compact ? 540 : 1700); i++) {
    const x = random()*48-24
    const y = random()*35
    const z = -random()*40
    drops.push(x,y,z, x+.04,y+.45,z)
  }
  const rainGeometry = new T.BufferGeometry()
  rainGeometry.setAttribute('position', new T.Float32BufferAttribute(drops, 3))
  const rain = new T.LineSegments(rainGeometry, new T.LineBasicMaterial({
    transparent: true, color: '#b8deff', opacity: .17, depthWrite: false
  }))
  rain.material.onBeforeCompile = shader => {
    shader.uniforms.fall = ground.material.uniforms.time
    shader.vertexShader = 'uniform float fall;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      'vec3 transformed = position; transformed.y = mod(position.y - fall*14.0 - mod(float(gl_VertexID), 2.0)*.45, 35.0) + mod(float(gl_VertexID), 2.0)*.45;'
    )
  }
  scene.add(rain)

  return {
    scene,
    update(camera, time) {
      sky.position.copy(camera.position)
      ground.material.uniforms.time.value = time
      rain.position.copy(camera.position)
      rain.position.y -= 15
      scene.fog.density = .0031 + .009 * T.MathUtils.smoothstep(-camera.position.z, -50, 90)
    },
    dispose() {
      for (const mesh of scene.children) {
        if (mesh.isInstancedMesh) mesh.dispose()
        mesh.material.map?.dispose()
        if (mesh === ground) ground.dispose()
        else mesh.material.dispose()
      }
      for (const geometry of new Set(scene.children.map(mesh => mesh.geometry))) geometry.dispose()
    }
  }
}
