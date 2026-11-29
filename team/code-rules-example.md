# Code writing rules of <project>

**Read by the Developer before any creation or change of code, by the Checker - when checking an edit, by the Architect - on a module boundary and when checking an edit of the rules.**

> A filled-in example for a made-up project: bike rental in Python. The data is made up. It shows how the "As in the project" places of the blank form `team/code-rules-template.md` are filled in; the rules of the blank form go into `<project>/CODE_RULES.md` and its parts as is and are not repeated here. Your own project fills it in for its own language and code structure.

Bike rental is one application in Python 3.12: a request server, scheduled jobs and a queue handler; a PostgreSQL database; external services - a payment gateway and SMS sending. Modules - `app/modules/<module>/`, shared blocks - `app/shared/`, the shared library - `app/settings/`, entry points - `app/entry/`. The check script - the project's linter in `tools/lint/`.

Modules: `rentals` - bike rentals for a period; `fleet` - the bike fleet and its condition; `payments` - payments for rentals; `notifications` - notifications to customers on events of other modules.

---

## Thresholds

> As in the project: function complexity is measured by `radon cc` as part of the linter.

---

## 1. Module

> As in the project: a module is the folder `app/modules/<module>/`, the list file - `module.py`. The header of the list file - purpose, data, library, door, events, subscriptions; the file's functions - the door, the types of the door's answer are declared there too. The module index and the code map are assembled by `tools/code_map.py` from the file headers into `docs/code_map.md`. The entry point's subscription list - `app/entry/subscriptions.toml`, a line "event → listener flow"; the line is added by the listener module.

```python
"""Module rentals: bike rentals for a period.

Data: tables rentals, rental_items.
Library: settings/deadlines.toml, settings/limits.toml.
Door: open_rental, rental_status.
Events: rental_opened, rental_closed.
Subscriptions: payments.payment_failed -> connector_payments.on_payment_failed.
"""
from typing import TypedDict

from app.modules.rentals import connector_open, connector_status


class RentalStatus(TypedDict):
    rental_id: str
    state: str
    due_at: str


def open_rental(customer_id: str, bike_ids: list[str], hours: int) -> RentalStatus:
    return connector_open.open_rental(customer_id, bike_ids, hours)


def rental_status(rental_id: str) -> RentalStatus:
    return connector_status.rental_status(rental_id)
```

Events are facts of the area: `rental_closed` (the rental is closed), not `send_receipt`. The receipt for a closed rental is sent by `notifications` with its listener.

---

## 2. Block

> As in the project: a block is an entry function and its internal functions with the `_` prefix in the file `blocks_<topic>.py` of the module folder. The file header - a docstring: the kind (`Kind: decision` or `Kind: action`) and the list of entry functions with their phrases.

```python
"""Kind: decision.
- decide_return: decide what happens to a returned bike
"""

# (condition, late) -> answer
RETURN_ANSWERS = {
    ("ok", False): "close",
    ("ok", True): "charge_late_fee",
    ("damaged", False): "inspect",
    ("damaged", True): "inspect",
}


# Returns the answer and its reason for a returned bike.
def decide_return(condition: str, hours_late: int, grace_hours: int) -> tuple[str, str]:
    late = hours_late > grace_hours
    return RETURN_ANSWERS[(condition, late)], f"condition={condition}, late={late}"
```

The no-penalty period `grace_hours` comes to the input: the library file is read by an action block as a connector step.

---

## 3. Connector

> As in the project: a connector is the file `connector_<group>.py` in the module folder; the header - a docstring: what connector it is, which blocks it manages, the group feature, the list of flows "launch → result". Each flow is a function, above it a comment with the flow's name and "launch → result". Sub-connectors needed by two connectors - `subconnectors.py` of the module. The stop on an error is the only condition in a connector, the form: `if result.error: return result` right after the step.

```python
"""Connector: bike returns of the rentals module.
Blocks: load_rental, read_settings, hours_between, decide_return.
Group: started by a bike return at a station.
Flows:
- return_bike: bike returned at a station -> rental closed, late fee charged or bike sent to inspection
"""

ROUTES = {
    "close": close_rental,
    "charge_late_fee": charge_late_fee,
    "inspect": send_to_inspection,
}


# return_bike: bike returned at a station -> rental closed, late fee charged or bike sent to inspection
def return_bike(rental_id: str, condition: str, returned_at: datetime) -> Result:
    rental = load_rental(rental_id)
    if rental.error:
        return rental
    deadlines = read_settings("deadlines", ["grace_hours"])
    if deadlines.error:
        return deadlines
    hours_late = hours_between(rental.due_at, returned_at)
    answer, reason = decide_return(condition, hours_late, deadlines.values["grace_hours"])
    return ROUTES[answer](rental, returned_at, reason)
```

`ROUTES` is the table "answer → sub-connector": a new branch is a new entry and its own sub-connector, not an `if` in the flow.

---

## 4. Library

> As in the project: the module's library - `app/modules/<module>/settings/`, the shared one - `app/settings/`; one kind - one TOML file: for example, `deadlines.toml` (deadlines), `limits.toml` (limits), `stations.toml` (lookup: station code → address), `queue.toml` (the queue's portion and pauses). The list of files and keys: of the shared library - the "Settings" section of `docs/ARCHITECTURE.md`, of the module's library - the module's section there. The module's library is read by its action block `read_settings(kind, keys)` from `blocks_settings.py`: only the `settings/` folder of its own module and only the requested keys. Secrets - `app/secrets.env`, not in git; next to it a template without values, `secrets.example.env`.

```toml
# deadlines.toml - rental deadlines
grace_hours = 1
max_rental_days = 14
```

---

## 5. Shared block and repeats

> As in the project: shared blocks - `app/shared/`, a file - one topic, the name - a noun: `http.py` (requests to external services), `journal.py` (the log), `access.py` (user rights), `dates.py` (parsing and calculating dates). The list of shared blocks with their kind and the list of accepted repeats - `app/shared/catalog.toml`. The code map - `docs/code_map.md` (section "1. Module").

```toml
[[block]]
name = "send_request"
file = "http.py"
kind = "action"
phrase = "send a request to an external service"

[[block]]
name = "hours_between"
file = "dates.py"
kind = "decision"
phrase = "count whole hours between two moments"

[[accepted_repeat]]
places = ["rentals/blocks_price.py:price_for_period", "fleet/blocks_repair.py:repair_cost"]
reason = "rental price follows the price list, repair cost follows the workshop rate"
```

The copy measure by example. The late fee is needed by `rentals` and `payments`; the change at which both places change the same way can be named - "the late fee rate has changed": this is a copy, the formula stays in `rentals`, `payments` takes it through the door. The rental price and the repair cost are calculated by a similar formula, but change for different reasons (the price list and the workshop rate): not a copy, a line in `accepted_repeat`.

---

## 6. Design rules

### 1. A repeated launch does not breed duplicates (idempotency)

> As in the project: the operation key - `<rental_id>:<operation>` (for example, `r-1042:charge_late_fee`). Before a write or a send, the action block inserts the key into the `operations` table with a unique key; the key already exists - the operation is skipped. To the payment gateway the same key goes as the request's idempotency header.

### 2. Related writes - all or nothing (transaction)

> As in the project: the rental and its lines (`rentals`, `rental_items`) are written by one action block `save_rental` inside `with db.transaction():`. Closing the rental and the bike's condition are different modules: `fleet` listens to the `rental_closed` event, there is no common transaction.

### 3. A batch instead of a request per element (N+1)

> As in the project: the conditions of all bikes of a rental - one request `load_bikes(bike_ids)` (`WHERE id = ANY(%s)`); SMS for a list of customers are put into the queue in one batch. In a loop over an element - only decision blocks, for example `decide_return`.

### 4. External service limits (queues)

> As in the project: SMS and payment retries go through the queue table `outbox`. A flow puts a job; the handler `app/entry/worker.py` takes up to 20 jobs per minute, on a "too many requests" answer or a timeout it retries with a growing pause, up to 5 attempts; the numbers - `app/settings/queue.toml`.

### 5. A file - as a stream, not whole in memory (streaming)

> As in the project: the monthly export of rides is written to CSV line by line from a database cursor; bike photos go to the file storage in 64 KB chunks from a read stream, the file is not read whole.

### 6. The log shows violations without reading the code (observability)

> As in the project: `app/shared/journal.py` at the end of each flow writes a line: the flow, the time of the flow and its steps (ms), peak memory (MB, by `tracemalloc`), the number of external calls (a counter in `http.py` and in the database access block). More than 20 external calls per launch or more than 200 MB of memory - a line with the `anomaly` mark.

---

## Open questions (not rules)

- The threshold of the `anomaly` mark (20 external calls) - one for all flows, or does the export flow have its own?
