import {h} from './dom.js';

// Lightweight isometric board illustration for the menu. No WebGL until a model opens.
export function blueprint(){
  const canvas=h('canvas',{class:'blueprint',width:800,height:560,'aria-hidden':'true'});
  const c=canvas.getContext('2d');
  c.scale(2,2);c.translate(202,177);
  const ink='#08283c',mint='#92ffdf',gold='#ffc378';
  function line(points,color,width=1,fill){
    c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function iso(x,y,z){return [(x-y)*.9,(x+y)*.4-z];}
  function block(x,y,z,w,d,b,top,edge='#4cb8b6'){
    const a=iso(x,y,z),r=iso(x+w,y,z),f=iso(x+w,y+d,z),l=iso(x,y+d,z);
    const lift=([x,y])=>[x,y-b];
    line([l,f,lift(f),lift(l)],edge,1,'#11344c');
    line([r,f,lift(f),lift(r)],edge,1,ink);
    line([a,r,f,l].map(lift),edge,1,top);
  }
  c.setLineDash([4,5]);
  for(const x of [-110,110])for(const y of [-75,75])
    line([iso(x,y,-18),iso(x,y,95)],'#57c1bf99');
  c.setLineDash([]);
  block(-116,-81,-16,232,162,6,'#13394c');
  block(-116,-81,10,232,162,6,'#13625f',mint);
  for(let i=0;i<12;i++){
    line([iso(-100+i*4,70,17),iso(-100+i*4,48,17),iso(-62+i*4,10,17),iso(72,10,17)],'#4bb8a9');
    block(42+i*5,-70,16,2,17,3,gold,gold);
    block(102,-37+i*5,16,11,2,2,gold,gold);
  }
  for(let i=0;i<3;i++){
    block(-103,-62+i*32,16,32,24,9,ink);
    block(52+i*19,22,16,11,43,8,ink);
    for(let j=0;j<5;j++)block(-107,-59+i*32+j*4,16,5,1,3,gold,gold);
  }
  for(const x of [-38,38])for(const y of [-38,38]){
    line([iso(x,y,17),iso(x,y,97)],'#75e9d99a');
  }
  block(-43,-43,17,86,86,6,ink);
  block(-43,-43,51,86,86,9,'#137874',mint);
  for(let i=-35;i<=35;i+=5){
    block(i,41,54,2,6,2,gold,gold);
    block(41,i,54,6,2,2,gold,gold);
  }
  block(-36,-36,84,72,72,8,'#69d7ce',mint);
  block(-28,-28,92,56,56,3,'#1f566c',mint);
  for(let i=-20;i<=20;i+=8)line([iso(i,-20,96),iso(i,20,96)],'#56a6a6');
  return canvas;
}

const paths=[
  'M9 3h6M10 3v7L4 20h16l-6-10V3M8 14h8',
  'M12 2 3 7v10l9 5 9-5V7L12 2M3 7l9 5 9-5M12 12v10',
  'M2 12h5l3-8 4 16 3-8h5',
  'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  'M3 4h18v13H3zM8 21h8m-4-4v4M7 9l2 2-2 2m5 0h4',
  'M3 6h12v12H3zM15 10l6-4v12l-6-4',
  'M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l4 2',
  'M13 2 4 14h7l-1 8 10-13h-8z',
  'M12 3 2 20h20L12 3m0 6v5m0 3v.2',
  'M3 7h18v13H3zM8 7V4h8v3M3 12h18m-9-1v3',
  'M4 4v16m5-16v16m4-16 6 16',
  'M7 3h10v7a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 15v5m-5 1h10'
];
export function navIcon(i){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',paths[i]);svg.append(path);return svg;
}
