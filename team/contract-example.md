# Contract: reminders about book return deadlines

> An example of filling in `team/contract-template.md`. The project, the decisions and the dates are made up. The contract is shown approved.

---

# FOR THE USER

<details open>
<summary><b>The idea and what you will get</b></summary>

## The idea

Readers of the city library borrow books through the app and often forget to return them on time: once a week the librarian collects the debtors from the loan cards and phones them. We make it so that the reader learns about the deadline in advance, and the librarian sees the debtors in one list. The reminder comes as an email three days before the deadline, through the same mail the app already uses to send registration emails: we do not connect a new service.

What it consists of:

```
Return deadline reminders
├─ email to the reader
│   ├─ when: three days before the deadline, once
│   ├─ what is in it: the books, the deadline, how to renew
│   └─ who does not get it: no email address, opted out of emails, already returned
└─ list of overdue books for the librarian
    ├─ who owes which book
    └─ how many days overdue
```

## What you will get

1. A reminder email to the reader three days before the return deadline.
2. A list of overdue books in the librarian section.

**What you do** - you upload the update to the server per the mission's deploy instruction; at the end you accept the work by this list.

**Server** - an app update goes out when the team finishes the checks.

**What is not here:** SMS and push notifications, automatic renewal, fines for being overdue.

</details>

---

# FOR AGENTS AND ACCEPTANCE

Tables are for AI: the work does exactly what is in their rows. Nothing is built or accepted by "The idea".

<details>
<summary><b>1. A reminder email to the reader three days before the return deadline</b></summary>

**Goal.** The reader learns about the deadline in advance and has time to return or renew the book, and the librarian has to phone debtors less often. The email is trusted because it comes on time, once and only when it matters. An extra or repeated email is worse than none: the reader opts out of emails, and the reminder no longer reaches them.

For all rows: true for every loan with a return deadline, including one made before the update was uploaded.

| Part of the result | What should come out |
|---|---|
| When it comes | The reminder comes once for each return deadline of a loan: on the day when three days remain until the deadline, and if on that day it did not fit into the mail limit - on the next day |
| Several books | Reminders to one reader on one day come as one email, which lists all these books |
| What is in the email | The title and author of each book, the return date, a link to renewal in the app |
| Who does not get it | A reader without an email address; a reader who opted out of emails in the profile; for a book returned before the reminder day |
| Renewed book | The reminder comes three days before the new deadline; it does not come for the old deadline |
| Mail limit | The emails per day do not exceed the limit of the mail plan; a reminder that did not fit comes on the next day rather than being lost |

</details>

<details>
<summary><b>2. A list of overdue books in the librarian section</b></summary>

**Goal.** The librarian opens one list and immediately sees whom to call and about which book, instead of going through the loan cards. The list can be trusted: every debtor is in it, and those who have already returned the book are not.

For all rows: the list is correct at the moment it is opened: returns and renewals marked in the app are already reflected in it.

| Part of the result | What should come out |
|---|---|
| Who is on the list | Every loan whose return deadline has passed and whose book has not been returned |
| What is in a row | The reader's name, phone and email; the book's title and author; the return deadline; how many days overdue |
| Order | The oldest overdue loan at the top |
| Empty list | No overdue books - a note saying so instead of an empty table |
| Access | Only a library employee opens the list; a reader sees it neither in the menu nor by a direct link |

</details>

<details>
<summary><b>Context</b></summary>

- User decisions of 2026-03-02: the text of "The idea" and the "What you will get" list; the reminder - three days before the deadline; SMS, push and a new mail service - not in this mission.
- The app's mail plan - 300 emails per day for all emails, including registration emails.
- The app already has a librarian section and opting out of emails in the reader's profile.

</details>

---

```yaml
status: approved
approved_by: user
approved_at: 2026-03-03
closed_at: none
```
