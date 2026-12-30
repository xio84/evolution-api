// Builds the body that the global error handler posts to WEBHOOK_EVENTS_ERRORS_WEBHOOK.
// It must never carry AUTHENTICATION_API_KEY or any instance token: the webhook URL
// is an outside endpoint, and the same object is written to the error log.

export type ErrorWebhookPayload = {
  event: 'error';
  data: {
    error: string;
    message: string;
    status: number;
    response: { message: string };
  };
  date_time: string;
  server_url: string;
};

export function buildErrorWebhookPayload(err: unknown, serverUrl: string, dateTime: string): ErrorWebhookPayload {
  const e = (err ?? {}) as Record<string, any>;
  const message = e['message'] || 'Internal Server Error';

  return {
    event: 'error',
    data: {
      error: e['error'] || 'Internal Server Error',
      message,
      status: e['status'] || 500,
      response: { message },
    },
    date_time: dateTime,
    server_url: serverUrl,
  };
}
