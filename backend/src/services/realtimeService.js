function buildEvent(eventName, payload) {
  return {
    event: eventName,
    occurredAt: new Date().toISOString(),
    payload,
  };
}

async function publish(eventName, payload) {
  const event = buildEvent(eventName, payload);

  return {
    delivered: false,
    reason: 'websocket_not_configured',
    event,
  };
}

module.exports = {
  buildEvent,
  publish,
};
