import { Color, type ColorRepresentation, type WebGLProgramParametersWithUniforms } from 'three'
import { cavityPaintGlsl } from '../webgl/cavity-paint.js'
import { strandSheenGlsl } from '../webgl/strand-sheen.js'

/** Tint sculpted creases using the paintCavity vertex channel in a Three.js standard material shader. */
export function paintCreases(shader: WebGLProgramParametersWithUniforms, strength: number, crease: ColorRepresentation) {
  shader.uniforms.paintStrength = { value: strength }
  shader.uniforms.paintCrease = { value: new Color(crease) }
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float paintCavity;\nvarying float vPaintCavity;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaintCavity = paintCavity;')
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      ${cavityPaintGlsl}
      varying float vPaintCavity;
      uniform float paintStrength;
      uniform vec3 paintCrease;`)
    .replace('#include <lights_physical_fragment>', `
      float paintUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
      diffuseColor.rgb *= s3CavityPaint(vPaintCavity, paintStrength, paintCrease, paintUp);
      #include <lights_physical_fragment>`)
}

/** Use the first directional light and the painted detail map to highlight selected atlas regions. */
export function withHairSheen(fragment: string, mask = 'true', strength = 1) {
  return fragment
    .replace('#include <common>', `#include <common>\n${strandSheenGlsl}`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        if (${mask}) {
          vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          vec3 sheen = s3StrandSheen(normal, up, normalize(vViewPosition), directionalLights[0].direction,
            texture2D(map, vMapUv).g, diffuseColor.rgb, directionalLights[0].color);
          reflectedLight.directSpecular += sheen * ${strength.toFixed(2)};
        }
      #endif`)
}
