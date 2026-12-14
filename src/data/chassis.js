// Group keys describe geometry reuse, never a parts compatibility whitelist.
const ms='https://learn.microsoft.com/en-us/surface/service-guides/surface-laptop-3-and-4/surface-laptop-3-and-4-device-information-and-service-parts';
const hp='https://h10032.www1.hp.com/ctg/Manual/c04823617.pdf';
const lenovo='https://download.lenovo.com/pccbbs/mobiles_pdf/t14g5_t16g3_p14sg5_hmm_en.pdf';
export const chassis={
 sl13:{title:'Surface Laptop 3 / 4 · 13,5″',ids:['microsoft-surface-laptop-3','microsoft-surface-laptop-4'],url:ms,
 note:'Tela preta RPN-00001 e teclado preto AMER/ASIA RPQ-00001 nas versões 1868, 1951 e 1959. Confira acabamento, idioma e SSD.'},
 sl15:{title:'Surface Laptop 3 / 4 · 15″',url:ms,
 note:'Tela preta CIC-00001 e teclado preto AMER/ASIA RPR-00001. A base de 15″ é diferente da de 13,5″.'},
 hp15:{title:'ProBook 650 / 655 G1',ids:['hp-probook-650-g1'],url:hp,
 note:'Base inferior 738692-001 em ambos. Tampa superior e placa variam entre Intel e AMD.'},
 hp14:{title:'ProBook 640 / 645 G1',url:hp,
 note:'Base inferior 738681-001 para 14″. Confira o modelo e o número de botões do touchpad.'},
 t14:{title:'ThinkPad T14 / P14s · Gen 5',ids:['lenovo-thinkpad-t14-gen5'],url:lenovo,
 note:'Manual de manutenção conjunto. Confira o tipo de máquina e a referência da tampa na Lenovo antes de comprar peças.'},
 air:{title:'MacBook Air 13″ · M2 / M3 / M4',ids:['apple-macbook-air-13-m3'],
 note:'Formato externo semelhante, sem ventoinha. Placas, cabos e fixações dependem da geração. Confira o código Axxxx.'},
 dell:{title:'Inspiron 15 · 3520 / 3525',ids:['dell-inspiron-15-3520'],
 note:'Família de 15,6″. A compatibilidade de carcaça não foi confirmada. Verifique a etiqueta de serviço na Dell.'}
};
export const chassisKey=m=>m.shell||Object.keys(chassis).find(k=>chassis[k].ids?.includes(m.id));
const study=(shell,brand,name,code,size,url=chassis[shell].url)=>({shell,brand,name,code,size,type:'laptop',url});
export const shellStudies=[
 study('sl15','Microsoft','Surface Laptop 3 15"','1872 / 1873','15'),
 study('sl15','Microsoft','Surface Laptop 4 15"','1953 / 1979','15'),
 study('hp15','HP','ProBook 655 G1 AMD','655 G1','15.6'),
 study('hp14','HP','ProBook 640 G1 Intel','640 G1','14'),
 study('hp14','HP','ProBook 645 G1 AMD','645 G1','14'),
 study('t14','Lenovo','ThinkPad T14 Gen 5 AMD','21MC / 21MD','14'),
 study('t14','Lenovo','ThinkPad P14s Gen 5 AMD','21ME / 21MF','14'),
 study('air','Apple','MacBook Air 13" (M2, 2022)','A2681','13.6','https://support.apple.com/en-us/111867'),
 study('air','Apple','MacBook Air 13" (M4, 2025)','A3240','13.6','https://support.apple.com/en-ca/122209'),
 study('dell','Dell','Inspiron 15 3525 AMD','3525','15.6','https://www.dell.com/support/product-details/en-us/product/inspiron-15-3525-laptop/resources/manuals')
];
export function groupCatalog(rows){
 const groups=new Map();
 for(const row of rows){
   const k=chassisKey(row.model)||row.model;
   if(!groups.has(k))groups.set(k,[]);
   groups.get(k).push(row);
 }
 return [...groups.values()];
}
