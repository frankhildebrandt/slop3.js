import { ScreenPainter, screenMaterial, textureSlot } from '../three/screen-pass.js'
import type { Texture, WebGLRenderer, WebGLRenderTarget } from 'three'

/**
 * Recover nonfinite edge samples from the direct neighbors and cap HDR values before filtering.
 */
const sanitizeShader = /* glsl */ `
  uniform sampler2D tColor;
  varying vec2 vUv;

  bool invalid(vec4 color) { return any(isnan(color)) || any(isinf(color)); }

  void main() {
    vec4 color = texture2D(tColor, vUv);
    if (!invalid(color)) { gl_FragColor = min(color, vec4(4096.0)); return; }
    vec2 texel = 1.0 / vec2(textureSize(tColor, 0));
    vec4 sum = vec4(0.0);
    float count = 0.0;
    for (int i = 0; i < 4; i++) {
      vec2 offset = vec2(i == 0 ? 1.0 : i == 1 ? -1.0 : 0.0, i == 2 ? 1.0 : i == 3 ? -1.0 : 0.0) * texel;
      vec4 neighbor = texture2D(tColor, vUv + offset);
      if (invalid(neighbor)) continue;
      sum += min(neighbor, vec4(4096.0));
      count += 1.0;
    }
    gl_FragColor = count > 0.0 ? sum / count : vec4(0.0, 0.0, 0.0, 1.0);
  }
`

/** Copy to a separate color attachment before feeding a temporal or spatial filter. */
export class HdrRepair {
  private readonly painter = new ScreenPainter()
  private readonly source = textureSlot()
  private readonly material = screenMaterial('sanitize', sanitizeShader, { tColor: this.source })

  render(gl: WebGLRenderer, source: Texture, target: WebGLRenderTarget) {
    if (target.texture === source) throw new Error('HDR repair requires a separate target.')
    this.source.value = source
    this.painter.draw(gl, this.material, target)
  }

  dispose() {
    this.source.value = null
    this.painter.dispose()
    this.material.dispose()
  }
}
