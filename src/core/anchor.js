// Local, translation-only image registration. Reject weak or ambiguous matches.
export function patch(frame,x,y){
 const pixels=[];
 if(x<6||x>=frame.width-6||y<6||y>=frame.height-6)return null;
 for(let j=y-6;j<=y+6;j++)for(let i=x-6;i<=x+6;i++){
   const k=(j*frame.width+i)*4;
   pixels.push((frame.data[k]+frame.data[k+1]*2+frame.data[k+2])/4);
 }
 const mean=pixels.reduce((a,b)=>a+b,0)/pixels.length;
 const centered=pixels.map(p=>p-mean),norm=Math.hypot(...centered);
 return norm<160?null:centered.map(v=>v/norm);
}
export function locate(frame,anchor){
 let best,runner=-1;
 for(let y=anchor.y-6;y<=anchor.y+6;y++)for(let x=anchor.x-6;x<=anchor.x+6;x++){
   const values=patch(frame,x,y);
   if(!values)continue;
   const score=values.reduce((sum,v,i)=>sum+v*anchor.values[i],0);
   if(!best||score>best.score){
     if(best)runner=best.score;
     best={x,y,score};
   }else runner=Math.max(score,runner);
 }
 return best&&best.score>.82&&best.score-runner>.015?best:null;
}
