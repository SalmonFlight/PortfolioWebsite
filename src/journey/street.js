import * as T from 'three'

export function shopfront(paint, text, color, random) {
  const map = paint(1024, 512, ctx => {
    ctx.fillStyle = '#131320'
    ctx.fillRect(0,0,1024,512)
    ctx.shadowBlur = 15
    ctx.shadowColor = color
    ctx.fillStyle = color
    ctx.font = '700 90px "Noto Sans HK"'
    ctx.textAlign = 'center'
    ctx.fillText(Array.from(text).join('  '), 512, 108)
    ctx.shadowBlur = 0
    ctx.fillRect(18, 134, 988, 4)
    for (let bay = 0; bay < 5; bay++) {
      const x = bay*200+14
      if (random() < .28) {
        ctx.fillStyle = '#293043'
        ctx.fillRect(x,174,190,338)
        ctx.fillStyle = '#101522'
        for (let y = 174; y < 512; y+=9) ctx.fillRect(x,y,190,3)
        continue
      }
      const wash = ctx.createLinearGradient(0,170,0,512)
      wash.addColorStop(0, '#ffdfa5')
      wash.addColorStop(.35, '#755544')
      wash.addColorStop(1, '#191a24')
      ctx.fillStyle = wash
      ctx.fillRect(x,174,190,338)
      for (let row=0; row<4; row++) {
        const y = 288 + row*59
        for (let item=0; item<10; item++) {
          ctx.fillStyle = ['#46312a','#161d28','#c36534','#bdae77'][Math.floor(random()*4)]
          ctx.fillRect(x+item*19,y,14,-12-random()*28)
        }
        ctx.fillStyle = '#201b23'
        ctx.fillRect(x,y,190,8)
      }
      ctx.fillStyle = color + '45'
      ctx.fillRect(x,186,42,312)
      ctx.fillStyle = '#fff5d7'
      ctx.fillRect(x+20,183,151,6)
      ctx.fillStyle = '#192132'
      ctx.fillRect(x+91,174,6,338)
    }
  })
  return new T.MeshBasicMaterial({ map })
}

export function streetFurniture(add, plain, glow) {
  const metal = '#313b4d'
  for (const z of [-26,-86,-164,-205]) {
    for (const side of [-1,1]) {
      const x = side*6.6
      add(plain,x,2.3,z,.14,4.6,.14,metal)
      add(plain,x,3.9,z,.55,1.48,.39,'#10131b')
      for (let i=0;i<3;i++) {
        const color = i === 0 ? '#ff392b' : '#282634'
        add(plain,x,4.34-i*.44,z+.22,.29,.29,.08,color)
      }
      add(glow,x,4.34,z+.35,2.8,2.8,0,'#ff1818')
      for (let i=1;i<7;i++) {
        add(plain,x,.72,z-i*1.7,.09,1.15,.09,metal)
        add(plain,x,1.2,z-i*1.7,.11,.11,.11,'#e4bc69')
      }
      add(plain,x,1.07,z-6,.08,.08,9,metal)
    }
    for (let i=-10;i<10;i++) {
      const x = i+.5
      add(plain,x,16+x*x*.014,z,1.03,.045,.045,'#0b101a',x*.028)
    }
  }

  // Parked red urban taxis, with silver roofs and illuminated roof boxes.
  for (const [x,z] of [[4.3,-52],[-4.45,-93],[4.4,-122],[-4.3,-176],[4.4,-193]]) {
    add(plain,x,.66,z,1.88,.68,4.5,'#a41220')
    add(plain,x,.95,z,1.88,.15,4.45,'#e32b31')
    add(plain,x,1.23,z,1.65,.54,2.6,'#172939')
    add(plain,x,1.52,z,1.72,.09,2.65,'#ccc6bc')
    add(plain,x,1.66,z,.6,.21,.28,'#fff5dd')
    add(plain,x,.65,z+2.27,.48,.15,.04,'#ffcb52')
    add(plain,x,.39,z+2.27,1.87,.14,.07,'#20222a')
    for (const side of [-1,1]) {
      add(plain,x+side*.68,.81,z+2.26,.45,.18,.06,'#ff3626')
      add(glow,x+side*.68,.81,z+2.4,2.6,1.7,0,'#ff150b')
      add(plain,x+side*.81,1.24,z+1.29,.073,.54,.06,'#b3b4c6')
      for (const offset of [-1.44,1.44])
        add(plain,x+side*.85,.32,z+offset,.21,.62,.71,'#0a0d15')
    }
  }
}
