# UI Wireframes (Text) — CodeMie TaskFlow

> These are low-fidelity text wireframes capturing the implemented layout. No visual design claims are made.

## Main Screen

```
+------------------------------------------------------+
| CodeMie TaskFlow                                     |
|                                                      |
| Add task: [___________________________] (Add)         |
|                                                      |
| Search tasks: [___________________________]           |
|                                                      |
| Filters:  [All]  [Active]  [Completed]                |
|                                                      |
| Summary: Total: 0   Active: 0   Completed: 0          |
|          [Clear completed]                            |
|                                                      |
| Task List                                             |
|  - [ ] Buy milk                         (Edit) (Del)  |
|  - [x] Read book                        (Edit) (Del)  |
|                                                      |
| Empty state (examples):                               |
|  - No tasks yet                                       |
|  - No active tasks                                    |
|  - No completed tasks                                 |
|  - No matching tasks                                  |
+------------------------------------------------------+
```

## Notes
- Search is above filters (ENH-2).
- Summary counts reflect the full dataset (ENH-1).
- Clear completed is always visible and disabled when completed = 0.
