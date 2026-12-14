import { tube, type TubeRing } from 'slop3.js/geometry/tube'
import { feather } from './feather.js'

function wing(data: number[], side: number) {
  for (let i=0; i<14; i++) {
    const t = i/13
    const x = 1.42+1.35*Math.sin(t*3.13)-.49*t
    const y = 2.01-2.93*t+.092*Math.sin(i*1.7)
    feather(data,32+i%3,[side*(.47+.52*(1-t)),.18+.418*(1-t)],
      [side*(1.63+1.39*t*(1-t)),.69-1.16*t], [side*x,y],.166-.062*t,-.34+.013*i)
  }
  for (let k=0; k<3; k++) {
    for (let i=0; i<10; i++) {
      const t=i/9, span = 1-.21*k
      const x = span*(.44+1.56*Math.cos(1.21*t))
      const y = 1.06-1.688*t-.127*k+.25*t*k
      feather(data,32+(i+k)%3,[side*.07,.136+.303*(1-t)],
        [side*span*(.82+.42*(1-t)),.854-.869*t], [side*x,y],.146-.023*k,-.111+.103*k+.013*i)
    }
  }
}

/** Separate wing, tail and head joints let the shader vary the pose without rebuilding the mesh. */
export function phoenix() {
  const data: number[] = []
  for (const side of [-1,1]) {
    wing(data,side)
    for (let j=0; j<6; j++) {
      const t=j/5
      feather(data,16+j%3,[0,.13],[side*(.266-.027*j),-.912-.81*t],
        [side*(1.56-1.48*t),-1.02-1.137*t+.081*Math.sin(j*2)],.099+.03*t,-.11+.044*j)
    }
    for (let j=0; j<4; j++) {
      feather(data,2,[side*.084,.4-.127*j],[side*.383,.34-.169*j],[side*(.477-.056*j),-.1-.197*j],
        .115-.011*j,.184+.032*j)
    }
  }
  function part(code: number, ...rings: TubeRing[]) {
    const path = rings.map(([x,y,z,h,w]): TubeRing => [z,y,-x,w,h])
    const { positions: p, indices } = tube(path,12)
    for (const i of indices) data.push(-p[3*i+2],p[3*i+1],p[3*i],code)
  }
  part(1,[0,-.642,.083,.036,.044],[0,-.089,.16,.242,.221],
    [0,.202,.16,.287,.255],[-.059,.427,.163,.212,.154],[-.051,.72,.163,.129,.142])
  part(49,[-.07,.586,.165,.121,.107],[-.034,.813,.173,.194,.164],
    [.094,.886,.178,.161,.131],[.261,.82,.188,.078,.076])
  part(51,[.134,.828,.194,.107,.086],[.33,.812,.218,.067,.061],
    [.394,.776,.222,.043,.039],[.412,.696,.23,.005,.006])
  part(52,[.012,.84,.301,.016,.022],[.125,.879,.31,.058,.042],[.221,.902,.293,.016,.018])
  part(53,[.086,.871,.354,.009,.009],[.134,.885,.351,.023,.021],[.163,.893,.348,.005,.005])
  for (let i=0; i<4; i++) {
    feather(data,48+i%3,[.126,.944],[-.226,1.128],[-.367-.154*i,1.353-.154*i],.051,.063+.026*i)
  }
  for (let i=0; i<4; i++) {
    const side=i%2===1?1:-1
    feather(data,i%3,[side*.135,.72-.053*i],[side*.184,.284],[side*.062,-.13-.11*i],.078,.337+.019*i)
  }
  return data
}
