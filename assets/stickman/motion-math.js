export function key(frame, points) {
  if (frame <= points[0][0]) return points[0][1];
  const i=points.findIndex(([t])=>t>=frame);
  if (i<0) return points.at(-1)[1];
  const [t0,a]=points[i-1], [t1,b,smooth]=points[i];
  const u=(frame-t0)/(t1-t0);
  return a+(b-a)*(smooth?u*u*(3-2*u):u);
}
export const range=(count, fn)=>Array.from({length:count},(_,i)=>fn(i));
export const grain=(i)=>((Math.sin(i*53.718+31.7)*17365.31)%1+1)%1;
