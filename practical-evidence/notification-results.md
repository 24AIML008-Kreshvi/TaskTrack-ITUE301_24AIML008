# Notification comparison
Same simulated 2000 ms delay in both modes. Record Postman POST /tasks response time and backend JSON timestamps for matching taskId. Blocking means awaiting notification inside request flow (not blocking the Node event loop). Async mode schedules work with setImmediate.
| Mode | API response ms | response-finished timestamp | notification-finished timestamp |
|---|---|---|---|
|blocking|Pending|Pending|Pending|
|async|Pending|Pending|Pending|
