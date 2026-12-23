import { ignore, withTimeout } from './async.js';

const COMMAND_TIMEOUT_MS = 60_000;

export const withDebugger = async (tabId, run) => {
  const target = { tabId };
  await chrome.debugger.attach(target, '1.3');
  const send = (method, params) =>
    withTimeout(chrome.debugger.sendCommand(target, method, params), COMMAND_TIMEOUT_MS, method);

  try {
    return await run(send);
  } finally {
    await chrome.debugger.detach(target).catch(ignore);
  }
};

// The function is sent to the page as text, so it cannot use anything outside its own body.
export const evaluate = async (send, pageFunction, argument) => {
  const { result, exceptionDetails } = await send('Runtime.evaluate', {
    expression: `(${pageFunction})(${JSON.stringify(argument) ?? ''})`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
};
