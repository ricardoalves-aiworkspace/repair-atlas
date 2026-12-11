// Microsoft Surface Pro 9 — catalog entry (data sheet level).
// Surface Laptop 3 and 4 13.5" are fully modelled in surface-laptop-3.js and surface-laptop-4.js.
// This device is NOT modelled in 3D yet: `geometry` is null and the UI says so. What is recorded here
// comes from Microsoft's service guides and specification pages, so that variants are not mixed up and
// the 3D work can start from verified facts. Nothing below is a placeholder for a finished simulation.
import { L } from '../../i18n/index.js';

const sources = {
  sg: { title: 'Microsoft Learn — Surface service guides', url: 'https://learn.microsoft.com/en-us/surface/service-guides', kind: 'official' },
  sku: { title: 'Microsoft Learn — Surface System SKU reference', url: 'https://learn.microsoft.com/en-us/surface/surface-system-sku-reference', kind: 'official' },
  limit: { title: 'Microsoft Learn — Battery Limit setting', url: 'https://learn.microsoft.com/en-us/surface/battery-limit', kind: 'official' },
  linux: { title: 'linux-surface — supported devices and features', url: 'https://github.com/linux-surface/linux-surface/wiki/Supported-Devices-and-Features', kind: 'community' },
};

const SOLDERED_RAM = L('Memória soldada à placa-mãe: não há slot.', 'Memory is soldered to the motherboard: there is no slot.', 'Mémoire soudée à la carte mère : pas d’emplacement.');

const eggRam = { id: 'ram', cls: 'incompatible', title: L('Upgrade de memória', 'Memory upgrade', 'Mise à niveau mémoire'),
  summary: L('Não é possível.', 'Not possible.', 'Impossible.'), why: SOLDERED_RAM, src: ['sg'] };
const eggSsdSame = { id: 'ssd-same', cls: 'official', title: L('Troca do rSSD por outro de mesma capacidade', 'Swapping the rSSD for one of the same capacity', 'Remplacement du rSSD par un de même capacité'),
  summary: L('Procedimento descrito no guia de serviço da Microsoft, com peça de reposição oficial.', 'Procedure described in Microsoft’s service guide, with an official spare part.', 'Procédure décrite dans le guide de service Microsoft, avec pièce de rechange officielle.'),
  needs: L('rSSD M.2 2230 de reposição; chave Torx Plus indicada no guia.', 'Replacement M.2 2230 rSSD; the Torx Plus driver named in the guide.', 'rSSD M.2 2230 de rechange ; tournevis Torx Plus indiqué dans le guide.'),
  procedure: L('Ver o guia de serviço do modelo.', 'See the model’s service guide.', 'Voir le guide de service du modèle.'),
  benefits: L('Recupera um equipamento com SSD defeituoso.', 'Recovers a machine with a failed SSD.', 'Remet en état une machine dont le SSD est défaillant.'),
  limits: L('A Microsoft orienta manter a capacidade original.', 'Microsoft’s guidance is to keep the original capacity.', 'Microsoft recommande de conserver la capacité d’origine.'),
  risks: L('Perda de dados sem backup e sem a chave do BitLocker.', 'Data loss without a backup and the BitLocker key.', 'Perte de données sans sauvegarde ni clé BitLocker.'), src: ['sg'] };
const eggSsdBig = { id: 'ssd-big', cls: 'conditional', title: L('rSSD M.2 2230 de maior capacidade', 'Larger-capacity M.2 2230 rSSD', 'rSSD M.2 2230 de plus grande capacité'),
  summary: L('O slot é M.2 2230 padrão; unidades maiores são fisicamente compatíveis, mas ficam fora da orientação da Microsoft.', 'The slot is a standard M.2 2230; larger drives fit physically but fall outside Microsoft’s guidance.', 'L’emplacement est un M.2 2230 standard ; des disques plus grands s’y logent mais sortent des recommandations de Microsoft.'),
  needs: L('SSD NVMe M.2 2230; imagem de recuperação do modelo.', 'M.2 2230 NVMe SSD; the model’s recovery image.', 'SSD NVMe M.2 2230 ; image de récupération du modèle.'),
  procedure: L('O mesmo acesso da troca oficial.', 'Same access as the official swap.', 'Même accès que pour l’échange officiel.'),
  benefits: L('Mais armazenamento.', 'More storage.', 'Plus de stockage.'),
  limits: L('Consumo e aquecimento da unidade escolhida não são validados pela Microsoft.', 'Power draw and heat of the chosen drive are not validated by Microsoft.', 'Consommation et chauffe du disque choisi ne sont pas validées par Microsoft.'),
  risks: L('Pode afetar a garantia; exige reinstalação do sistema.', 'May affect warranty; requires reinstalling the system.', 'Peut affecter la garantie ; exige la réinstallation du système.'), src: ['sg'] };
const eggSsdLong = { id: 'ssd-long', cls: 'incompatible', title: L('SSD M.2 2242 ou 2280', 'M.2 2242 or 2280 SSD', 'SSD M.2 2242 ou 2280'),
  summary: L('Não cabe.', 'Does not fit.', 'Ne rentre pas.'), why: L('O compartimento aceita apenas o comprimento 2230 (30 mm).', 'The bay accepts only the 2230 length (30 mm).', 'Le logement n’accepte que la longueur 2230 (30 mm).'), src: ['sg'] };
const eggLimit = { id: 'battlimit', cls: 'official', title: L('Battery Limit (carga máxima de 50 %)', 'Battery Limit (50 % maximum charge)', 'Battery Limit (charge maximale de 50 %)'),
  summary: L('Opção do UEFI Surface para equipamentos que ficam sempre na tomada.', 'A Surface UEFI option for devices that stay plugged in.', 'Option de l’UEFI Surface pour les appareils toujours branchés.'),
  needs: L('Acesso ao UEFI Surface.', 'Access to the Surface UEFI.', 'Accès à l’UEFI Surface.'), procedure: L('UEFI → Boot configuration → Advanced Options → Enable Battery Limit Mode.', 'UEFI → Boot configuration → Advanced Options → Enable Battery Limit Mode.', 'UEFI → Boot configuration → Advanced Options → Enable Battery Limit Mode.'),
  benefits: L('Reduz o desgaste da bateria.', 'Reduces battery wear.', 'Réduit l’usure de la batterie.'), limits: L('Metade da autonomia fora da tomada.', 'Half the runtime on battery.', 'Moitié de l’autonomie sur batterie.'), risks: L('Nenhum.', 'None.', 'Aucun.'), src: ['limit'] };


const pending = L(
  'Modelo 3D ainda não construído. Esta entrada reúne apenas dados verificados para que a modelagem comece de fatos, não de suposições.',
  '3D model not built yet. This entry only gathers verified data so that modelling starts from facts, not guesses.',
  'Modèle 3D pas encore construit. Cette fiche ne réunit que des données vérifiées afin que la modélisation parte de faits, non de suppositions.');

export default [
  {
    id: 'microsoft-surface-pro-9', manufacturer: 'Microsoft', family: 'Surface', name: 'Surface Pro 9', kind: 'tablet-2in1', year: 2022, status: 'datasheet',
    codes: ['2038', '1996', '1997', 'Surface_Pro_9', 'Surface_Pro_9_With_5G'], geometry: null, confidence: pending,
    variants: [
      { id: 'sp9-intel', code: '2038', market: 'Intel · Wi-Fi', conf: 'confirmed', src: ['sku'] },
      { id: 'sp9-5g', code: '1996 / 1997', market: 'Microsoft SQ3 · 5G', conf: 'confirmed', src: ['sku'] },
    ],
    specs: [
      { k: L('Dimensões / peso', 'Dimensions / weight', 'Dimensions / poids'), v: '287 × 209 × 9.3 mm · 879 g (Intel)', conf: 'confirmed', src: ['sg'] },
      { k: L('Tela', 'Display', 'Écran'), v: '13" · 2880 × 1920 · 120 Hz', conf: 'confirmed', src: ['sg'] },
      { k: L('Processadores', 'Processors', 'Processeurs'), v: 'Intel Core i5-1235U / i7-1255U (2038) · Microsoft SQ3 (1996 / 1997)', conf: 'confirmed', src: ['sg'] },
      { k: L('Portas', 'Ports', 'Ports'), v: L('2038: 2× USB-C com Thunderbolt 4 · 5G: 2× USB-C 3.2 (sem Thunderbolt) · Surface Connect', '2038: 2× USB-C with Thunderbolt 4 · 5G: 2× USB-C 3.2 (no Thunderbolt) · Surface Connect', '2038 : 2× USB-C avec Thunderbolt 4 · 5G : 2× USB-C 3.2 (sans Thunderbolt) · Surface Connect'), conf: 'confirmed', src: ['sg'] },
      { k: L('Bateria', 'Battery', 'Batterie'), v: '47.7 Wh', conf: 'confirmed', src: ['sg'] },
    ],
    notes: [
      { id: 'ram', k: L('Memória', 'Memory', 'Mémoire'), v: SOLDERED_RAM, src: ['sg'] },
      { id: 'ssd', k: L('Armazenamento', 'Storage', 'Stockage'), v: L('rSSD M.2 2230 atrás de uma tampa sob o suporte (kickstand), 1 parafuso Torx Plus 3IP.', 'M.2 2230 rSSD behind a door under the kickstand, 1 × Torx Plus 3IP screw.', 'rSSD M.2 2230 derrière une trappe sous la béquille, 1 vis Torx Plus 3IP.'), src: ['sg'] },
      { id: 'parts', k: L('Peças oficiais', 'Official parts', 'Pièces officielles'), v: L('Tela, bateria, módulo térmico, placa-mãe, alto-falantes, câmeras, conector Surflink, kickstand e rSSD.', 'Display, battery, thermal module, motherboard, speakers, cameras, Surflink connector, kickstand and rSSD.', 'Écran, batterie, module thermique, carte mère, haut-parleurs, caméras, connecteur Surflink, béquille et rSSD.'), src: ['sg'] },
      { id: 'variants', k: L('Atenção às variantes', 'Mind the variants', 'Attention aux variantes'), v: L('Intel (2038) e 5G (1996/1997) têm placas, portas e guias de serviço diferentes.', 'Intel (2038) and 5G (1996/1997) have different boards, ports and service guides.', 'Intel (2038) et 5G (1996/1997) ont des cartes, des ports et des guides de service différents.'), src: ['sg', 'sku'] },
    ],
    eggs: [eggSsdSame, eggSsdBig, eggSsdLong, eggRam, eggLimit,
      { id: 'egpu', cls: 'conditional', title: L('GPU externa', 'External GPU', 'GPU externe'),
        summary: L('Apenas na variante Intel (2038), que tem Thunderbolt 4. Na variante 5G não é possível: USB-C sem Thunderbolt.', 'Only on the Intel variant (2038), which has Thunderbolt 4. Not possible on the 5G variant: USB-C without Thunderbolt.', 'Uniquement sur la variante Intel (2038), dotée de Thunderbolt 4. Impossible sur la variante 5G : USB-C sans Thunderbolt.'),
        needs: L('Gabinete Thunderbolt com fonte própria e placa de vídeo.', 'A self-powered Thunderbolt enclosure and a graphics card.', 'Boîtier Thunderbolt auto-alimenté et carte graphique.'), procedure: L('Sem desmontagem.', 'No disassembly.', 'Sans démontage.'),
        benefits: L('Desempenho gráfico muito superior em monitor externo.', 'Far higher graphics performance on an external monitor.', 'Performances graphiques bien supérieures sur moniteur externe.'), limits: L('Processador de baixo consumo limita o ganho.', 'The low-power processor limits the gain.', 'Le processeur basse consommation limite le gain.'), risks: L('Custo alto.', 'High cost.', 'Coût élevé.'), src: ['sg'] },
      { id: 'battery', cls: 'official', title: L('Troca da bateria', 'Battery replacement', 'Remplacement de la batterie'),
        summary: L('A bateria é peça de reposição oficial com procedimento no guia de serviço.', 'The battery is an official spare part with a procedure in the service guide.', 'La batterie est une pièce officielle avec procédure dans le guide de service.'),
        needs: L('Bateria oficial; ferramentas do guia.', 'Official battery; the tools named in the guide.', 'Batterie officielle ; outils du guide.'), procedure: L('Exige remover a tela (colada).', 'Requires removing the (glued) display.', 'Exige de déposer l’écran (collé).'),
        benefits: L('Recupera autonomia.', 'Restores runtime.', 'Restaure l’autonomie.'), limits: L('Procedimento destinado a técnicos.', 'Procedure intended for technicians.', 'Procédure destinée aux techniciens.'), risks: L('Quebrar a tela ao descolar.', 'Cracking the display while removing it.', 'Casser l’écran en le décollant.'), src: ['sg'] },
      { id: 'linux', cls: 'experimental', title: L('Linux', 'Linux', 'Linux'),
        summary: L('Depende do projeto comunitário linux-surface; o suporte varia por variante e por recurso.', 'Depends on the community linux-surface project; support varies by variant and feature.', 'Dépend du projet communautaire linux-surface ; la prise en charge varie selon la variante et la fonction.'),
        needs: L('Kernel linux-surface.', 'The linux-surface kernel.', 'Le noyau linux-surface.'), procedure: L('Ver a tabela de recursos do projeto.', 'See the project’s feature matrix.', 'Voir la matrice de fonctions du projet.'),
        benefits: L('Sistema alternativo.', 'An alternative system.', 'Un système alternatif.'), limits: L('Recursos podem não funcionar.', 'Some features may not work.', 'Certaines fonctions peuvent ne pas marcher.'), risks: L('Perda de dados ao reparticionar.', 'Data loss when repartitioning.', 'Perte de données lors du repartitionnement.'), src: ['linux'] }],
    sources,
  },
];
