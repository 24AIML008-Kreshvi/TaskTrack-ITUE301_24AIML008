# Task 4 measurements (fill with actual results)
## Lazy loading
Use production preview at localhost:4173, start on /login in both modes, DevTools Network Disable cache, same throttling and browser. Record initial JS transferred (JS filter) and Load time (All filter). Repeat three times per mode. Verify dashboard/activity chunks are requested only on navigation in lazy mode.
| Mode | Run | JS transferred | Load time |
|---|---|---|---|
| Eager | 1 | | |
| Eager | 2 | | |
| Eager | 3 | | |
| Lazy | 1 | | |
| Lazy | 2 | | |
| Lazy | 3 | | |
## Cache
After authenticated task write, GET /tasks twice: MISS then HIT. Repeat 3 times. Record Postman response time and X-Cache header.
| Pair | MISS ms | HIT ms |
|---|---|---|
|1|||
|2|||
|3|||
Update a task, GET /tasks and verify MISS and updated title. Next GET should HIT. Cache TTL is 60 seconds.
No measurements recorded yet.
