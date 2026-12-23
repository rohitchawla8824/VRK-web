// Time in seconds. The white casing never inherits these rotations.
export function scan(seconds) {
  const phase = seconds * Math.PI / 7
  return [55 * Math.tanh(1.55*Math.sin(phase))/Math.tanh(1.55), 9-7*Math.cos(phase*2)]
}
export function aim(model,pan,tilt) {
  model.pan.rotation.y=pan*Math.PI/180
  model.tilt.rotation.x=tilt*Math.PI/180
}
