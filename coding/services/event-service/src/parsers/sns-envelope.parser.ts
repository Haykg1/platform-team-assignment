export function parseSnsEnvelope(body: string): unknown {
  try {
    const outer = JSON.parse(body) as { Message?: string; Type?: string };
    if (outer.Type === 'Notification' && typeof outer.Message === 'string') {
      try {
        return JSON.parse(outer.Message);
      } catch {
        return outer.Message;
      }
    }
    return outer;
  } catch {
    return body;
  }
}
