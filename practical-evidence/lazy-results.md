# Observed lazy loading measurements
Microsoft Edge, Disable cache checked, No throttling, HTTP 200. Mode labels assume the instructed preview commands were used.
| Run | Eager JS kB | Eager load ms | Lazy JS kB | Lazy load ms |
|---|---:|---:|---:|---:|
|1|56.7|127|57.1|111|
|2|56.7|135|57.1|122|
|3|56.7|121|57.1|131|
|Average|56.7|127.67|57.1|121.33|

Observed load time reduction 4.96%; transferred JS increased 0.71%. Small components and splitting overhead may explain the increase. Timing variability prevents strong causal conclusions. Separate chunk requests on navigation remain to be verified.
