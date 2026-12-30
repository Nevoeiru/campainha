import { useEffect, useState } from 'react';
import fetchPublicConfig from '../services/fetchPublicConfig.js';
import getDefaultBuildingConfig from '../utils/getDefaultBuildingConfig.js';

export default function usePublicConfig(qrToken = '') {
  const [config, setConfig] = useState(() => getDefaultBuildingConfig());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchPublicConfig(qrToken)
      .then((data) => {
        if (!active || !data) {
          return;
        }
        setConfig((prev) => ({
          ...prev,
          buildingName: data.buildingName || prev.buildingName,
          blocks: Array.isArray(data.blocks) && data.blocks.length > 0 ? data.blocks : prev.blocks,
          registeredBlocks: Array.isArray(data.registeredBlocks)
            ? data.registeredBlocks
            : prev.registeredBlocks,
          totalRegisteredUnits:
            typeof data.totalRegisteredUnits === 'number'
              ? data.totalRegisteredUnits
              : prev.totalRegisteredUnits,
          requireLocation: Boolean(data.requireLocation),
          requireQrToken: Boolean(data.requireQrToken),
          qrTokenValid: data.qrTokenValid !== false,
          vapidPublicKey: data.vapidPublicKey || prev.vapidPublicKey,
        }));
      })
      .catch(() => {
        // Keep safe defaults for offline or local preview
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [qrToken]);

  return { config, loading };
}
