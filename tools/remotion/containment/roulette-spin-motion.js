// A constant-speed lap hands off to a power-curve brake at the same velocity.
export const LOOP_HANDOFF=33;
export const FALSE_STOP=93;
export const REVERSE_START=108;
export const TRUE_STOP=123;
export const ATTACK_START=135;
export const LOOP_OFFSET=ATTACK_START-45;

export function makeTwoPassSpin(podSpacing,paneWidth,slots){
  const start=-8*podSpacing;
  const lap=slots*podSpacing;
  const speed=lap/LOOP_HANDOFF;
  const peak=podSpacing-.4*paneWidth;
  const approach=FALSE_STOP-LOOP_HANDOFF;
  const exponent=speed*approach/(peak-start);
  return frame=>{
    if(frame<LOOP_HANDOFF)return start-lap+speed*frame;
    if(frame<FALSE_STOP){
      const t=(frame-LOOP_HANDOFF)/approach;
      return peak-(peak-start)*Math.pow(1-t,exponent);
    }
    if(frame<REVERSE_START)return peak;
    if(frame<TRUE_STOP){
      const t=(frame-REVERSE_START)/(TRUE_STOP-REVERSE_START);
      return peak*(1-t*t*(3-2*t));
    }
    return 0;
  };
}
