// Virtual fuses in a series path followed by a load. All quantities are illustrative.
export const components=[
  {id:'F1',pins:['VIN','SYS'],ohms:0},
  {id:'F2',pins:['SYS','OUT'],ohms:0},
  {id:'R1',pins:['OUT','GND'],ohms:100}
];
export function board(fault=0){
  return {fault,heat:0,broken:false,fixed:false,passed:false};
}
export function measure(state,index){
  const normal=components[index].ohms;
  if(index===state.damagedPad)return Infinity;
  if(index!==state.fault||state.fixed)return normal;
  return normal?0:Infinity;
}
export function solder(state,index,action,power){
  if(state.broken||state.passed)return state;
  if(action==='verify')return {...state,passed:state.fixed};
  if(action==='cool')return {...state,heat:0};
  if(![1,2,3].includes(power))return state;
  const heat=state.heat+power;
  const broken=heat>4;
  const correct=index===state.fault&&action===(components[index].ohms?'wick':'join');
  return {...state,heat,broken,damagedPad:broken?index:null,fixed:!broken&&(state.fixed||(correct&&heat>=2))};
}

// No device, firmware or disk APIs. An incorrect choice never advances the virtual machine.
export const install=[
  ['UEFI · USB','UEFI · NVMe','PXE'],
  ['NVMe 512 GB','USB 16 GB','SATA 2 TB'],
  ['GPT · EFI','MBR · Legacy'],
  ['UEFI · NVMe','UEFI · USB','PXE'],
  ['LAN 2.5G','Audio HD','Wi-Fi 6'],
  ['Wi-Fi 6','LAN 2.5G','GPU'],
  ['GPU','Audio HD','LAN 2.5G']
];
export function bootChoice(stage,value){
  return stage>=0&&stage<install.length&&install[stage][0]===value?stage+1:stage;
}
