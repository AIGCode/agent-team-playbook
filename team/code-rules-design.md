# Code writing rules of <project>: design rules

A part of the code writing rules: read together with the entry - "Order of creating and changing code", "Terms", "Thresholds" (in the framework - `team/code-rules-template.md`, in the project - `<project>/CODE_RULES.md`). In the project this file is `<project>/CODE_RULES_DESIGN.md`.

## 6. Design rules

Six places where code written by AI breaks unnoticed by the functional specification and the tests. The Developer writes per the rules below; what can be counted is double-checked by the script, the rest - by the Checker.

### 1. A repeated launch does not breed duplicates (idempotency)

A flow can fall over in the middle and be launched again. Each write or send to the outside world rests on a unique operation key (for example, a record number, an event hash): before the write, a check - an operation with this key has already been done - skip or update, not create a new one. Why: otherwise a restart from the beginning creates duplicate records and repeated notifications.

> As in the project: [the operation key and where it is marked that the operation is done]

### 2. Related writes - all or nothing (transaction)

Related writes of one step into several tables inside one module - in one transaction: any part fails - the database rolls back all changes. Why: otherwise a failure on the last table leaves the first ones half-written. Writing into two modules together - "1. Module", "How it grows".

> As in the project: [how a transaction is opened and which writes are in it]

### 3. A batch instead of a request per element (N+1)

In a loop over one element - only decision blocks: they do not go outside and work instantly. An action block takes the list whole in one connector step and makes one batch request to the database or the service; one element at a time - only a service that does not accept batches. Why: a hundred elements one at a time - a hundred network requests instead of one, the flow is hundreds of times slower and runs into the service's limit.

> As in the project: [how an action block takes a batch]

### 4. External service limits (queues)

External services limit the number of requests per second or minute. Mass operations and heavy exchanges with external services go through a background queue: the flow puts jobs into the queue, the handler processes them in small portions with a pause and retries on a temporary failure of the service. Why: a direct flow on a large volume runs into the limit (the answer "too many requests") or into the server timeout and fails.

> As in the project: [queue, handler, portion, pause, retries]

### 5. A file - as a stream, not whole in memory (streaming)

An action block passes a file as a stream, in chunks of a few kilobytes: the read stream is immediately redirected into the write stream, the file is not loaded into memory whole. Why: on a large file or with several flows at once, memory runs out, and the server falls over.

> As in the project: [how files are passed, chunk size]

### 6. The log shows violations without reading the code (observability)

The shared log block itself writes three metrics on each flow launch: the execution time of the flow and its steps (ms), peak memory (MB), an external calls counter - how many times per run the flow went to the database and external services. Why: an anomaly in the numbers (for example, a hundred database requests in one launch or a memory jump) shows the step where a loop with requests is written or streaming is forgotten - without reading the code.

> As in the project: [where the log is, how the metrics are counted, what counts as an anomaly]
