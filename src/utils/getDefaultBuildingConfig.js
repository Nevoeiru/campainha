const DEFAULT_APARTMENTS = [
  '101',
  '102',
  '103',
  '104',
  '201',
  '202',
  '203',
  '204',
  '301',
  '302',
  '303',
  '304',
  '401',
  '402',
  '403',
  '404',
];

export default function getDefaultBuildingConfig() {
  return {
    buildingName: 'Condomínio Imaculada Conceição',
    blocks: [
      { id: 'A', label: 'Bloco A', apartments: DEFAULT_APARTMENTS },
      { id: 'B', label: 'Bloco B', apartments: DEFAULT_APARTMENTS },
    ],
    requireLocation: false,
    requireQrToken: false,
    vapidPublicKey: import.meta.env.VITE_VAPID_PUBLIC_KEY || '',
  };
}
