const DEFAULT_BLOCKS = [
  { id: 'A', label: 'Bloco A', apartments: [] },
  { id: 'B', label: 'Bloco B', apartments: [] },
];

export default function getDefaultBuildingConfig() {
  return {
    buildingName: 'Condomínio Imaculada Conceição',
    blocks: DEFAULT_BLOCKS,
    registeredBlocks: DEFAULT_BLOCKS,
    totalRegisteredUnits: 0,
    requireLocation: false,
    requireQrToken: false,
    vapidPublicKey: import.meta.env.VITE_VAPID_PUBLIC_KEY || '',
  };
}
