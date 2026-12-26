// Mô hình vật lý game: lực/năng lượng là đơn vị trừu tượng, không phải thông số động cơ thật.
export function createFlight({mass=5,power=70,gravity=9.8}={}){
 let t=0,y=0,v=0,done=false;const drag=.018;
 return {step(dt){
  if(done)return {t,y,v,done};
  const thrust=power*0.22*Math.max(0,1-t/4); // lực giả lập giảm dần theo thời gian game
  const acceleration=thrust/Math.max(1,mass)-gravity*.18-drag*v*Math.abs(v);
  v+=acceleration*dt;y+=v*dt;t+=dt;
  if(y<=0&&t>.15){y=0;v=0;done=true}
  if(t>18){done=true}
  return {t,y,v,done};
 }};
}
