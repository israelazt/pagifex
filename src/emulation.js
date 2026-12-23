import { ignore } from './async.js';

export const emulate = async (send, { width, height }, scale) => {
  await send('Emulation.setScrollbarsHidden', { hidden: true });
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: scale,
    mobile: false,
  });
};

export const clearEmulation = async (send) => {
  await send('Emulation.clearDeviceMetricsOverride').catch(ignore);
  await send('Emulation.setScrollbarsHidden', { hidden: false }).catch(ignore);
};
