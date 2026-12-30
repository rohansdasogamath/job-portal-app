// Every successful response has the same shape: { success, data, meta? }
export function sendData(res, data, { status = 200, meta } = {}) {
  res.status(status).json({ success: true, data, ...(meta && { meta }) });
}
