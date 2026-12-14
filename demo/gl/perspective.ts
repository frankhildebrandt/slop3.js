/** Use alpha for standard perspective depth between the scene and the lens pass. */
export const depthEncoding = /* glsl */ `
  float depthOf(float distance, vec2 planes) {
    return planes.y * (1. - planes.x / distance) / (planes.y - planes.x);
  }
`

export const perspective = /* glsl */ `
  mat4 cameraLens(float focal, vec2 planes, vec2 center) {
    float span = planes.x - planes.y;
    return mat4(focal * size.y / size.x, 0., 0., 0.,
                0., focal, 0., 0.,
                -2. * center * vec2(size.y / size.x, 1.), (planes.y + planes.x) / span, -1.,
                0., 0., 2. * planes.x * planes.y / span, 0.);
  }
`
