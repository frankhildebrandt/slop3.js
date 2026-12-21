// The strip contains red, white and blue. At pixel zero the plate jitter and ink pressure are known.
export const visualizer = [
  ['s3InkPrint(strip,vec2(.5),vec2(0.),vec2(2.,0.),0.)', [1, 1, 1]],
  ['s3InkPrint(strip,vec2(.5),vec2(0.),vec2(2.,0.),1.)', [.415, 0, 0]],
  ['s3SignalTear(strip,vec2(.5),4.,63.,0.)', [1, 1, 1]],
  ['s3SignalTear(strip,vec2(.66,.5),0.,1.,1.)', [0, 1, 1]],
  ['vec3(s3SignalOffset(.1,4.2,1.,1.),s3SignalOffset(.7,4.9,1.,1.),s3SignalOffset(.1,2.,1.,1.))',
    [.042995, .042995, 0]],
  ['vec3(s3SoapFilm(vec3(0.,0.,1.),vec3(0.,0.,1.),vec3(0.),0.).a)', [.3, .3, .3]],
  ['vec3(s3SoapFilm(vec3(1.,0.,0.),vec3(0.,0.,1.),vec3(.5),1.).a)', [1, 1, 1]],
  ['s3TunnelAxis(1.,0.)', [0, 0, -1]],
  ['s3SpectralTunnel(0.,0.,0.,0.,0.)', [1.06 * 1.17 * .69, 1.4, -8]],
  ['s3SpectralTunnel(0.,0.,0.,1.,1.)', [1.37 * 1.26 * .69, 1.4, -8]],
]
