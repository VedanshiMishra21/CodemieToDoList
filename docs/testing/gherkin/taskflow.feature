Feature: CodeMie TaskFlow - Enhanced task controls
  Background:
    Given the TaskFlow app is opened
    And localStorage key "taskflow.tasks" is available

  # ENH-1 (CTF-3): Summary counts + Clear completed

  Scenario: Summary counts reflect dataset totals
    Given I have tasks:
      | text         | completed |
      | Buy milk     | false     |
      | Read book    | true      |
      | Email John   | false     |
    When the app renders
    Then the Total count should be 3
    And the Active count should be 2
    And the Completed count should be 1

  Scenario: Summary counts do not change when filter changes
    Given I have tasks:
      | text      | completed |
      | Task A    | false     |
      | Task B    | true      |
    When I select the "Completed" filter
    Then the Total count should be 2
    And the Active count should be 1
    And the Completed count should be 1

  Scenario: Clear completed button is disabled when there are no completed tasks
    Given I have tasks:
      | text      | completed |
      | Task A    | false     |
      | Task B    | false     |
    When the app renders
    Then the "Clear completed" button should be disabled

  Scenario: Clear completed shows confirmation and cancel keeps tasks
    Given I have tasks:
      | text      | completed |
      | Task A    | true      |
      | Task B    | false     |
    When I click "Clear completed"
    And I cancel the confirmation dialog
    Then the task list should still contain 2 tasks
    And the Completed count should be 1

  Scenario: Clear completed removes all completed tasks globally
    Given I have tasks:
      | text      | completed |
      | Task A    | true      |
      | Task B    | false     |
      | Task C    | true      |
    When I click "Clear completed"
    And I accept the confirmation dialog
    Then the task list should contain 1 task
    And the Completed count should be 0

  # ENH-2 (CTF-2): Search

  Scenario: Search is case-insensitive
    Given I have tasks:
      | text        | completed |
      | Read Book   | false     |
      | Write code  | false     |
    When I type "read" into the search input
    Then I should see 1 visible task
    And the visible task should contain text "Read Book"

  Scenario: Search trims whitespace
    Given I have no tasks
    When I type "   " into the search input
    Then I should see the empty state message "No tasks yet"

  Scenario: Search works with Active filter
    Given I have tasks:
      | text      | completed |
      | Plan trip | true      |
      | Plan day  | false     |
    When I select the "Active" filter
    And I type "plan" into the search input
    Then I should see 1 visible task
    And the visible task should contain text "Plan day"

  Scenario: No matches shows a dedicated message
    Given I have tasks:
      | text      | completed |
      | Task A    | false     |
    When I type "zzzz" into the search input
    Then I should see the empty state message "No matching tasks"
