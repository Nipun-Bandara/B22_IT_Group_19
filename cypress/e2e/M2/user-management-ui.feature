@ui
Feature: User Management page
  The Admin finds Client accounts and activates or deactivates them (SRS 6.6).

  @M2-UI-01
  Scenario: The user list shows only Client accounts, newest first
    Given the admin is logged in to the Admin App
    And these registered clients, named with a tag unique to this scenario:
      | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 | C11 |
    And the client "C11" has been deactivated
    When the admin searches the user list for the scenario tag
    Then the user list has the columns "Username, Full Name, Email, Registered Date, Status, Action"
    And the user list shows exactly these clients, in order:
      | C11 | C10 | C9 | C8 | C7 | C6 | C5 | C4 | C3 | C2 |
    And the user list shows "C11" as "Inactive" in grey with only the action "Activate"
    And the user list shows "C10" as "Active" in green with only the action "Deactivate"
    When the admin goes to page 2 of the user list
    Then the user list shows exactly these clients, in order:
      | C1 |
    When the admin searches the user list for "admin@qatraining.local"
    Then the user list is empty with the message "No users found"

  @M2-UI-02
  Scenario: Search matches part of the email and never lists the Admin account
    Given the admin is logged in to the Admin App
    When the admin searches the user list for "QATRAINING"
    Then every listed user has "qatraining" in the email
    And the user list includes "user" but not "admin"
    When the admin searches the user list for a name that no user has
    Then the user list is empty with the message "No users found"

  @M2-UI-03
  Scenario: The "Inactive" filter lists only Inactive clients
    Given the admin is logged in to the Admin App
    And these registered clients, named with a tag unique to this scenario:
      | Amila | Nuwan |
    And the client "Amila" has been deactivated
    When the admin searches the user list for the scenario tag
    Then the status filter is "All"
    And the user list shows exactly these clients, in order:
      | Nuwan | Amila |
    When the admin filters the user list by status "Inactive"
    Then the user list shows exactly these clients, in order:
      | Amila |
    And the user list shows "Amila" as "Inactive" in grey with only the action "Activate"

  @M2-UI-04 @known-bug @BUG-004
  Scenario: Cancelling the Deactivate dialog changes nothing
    Given a registered client "Ruwan"
    And the admin is logged in to the Admin App
    When the admin chooses to deactivate "Ruwan" in the user list
    Then the admin is asked to confirm the deactivation of "Ruwan"
    When the admin cancels the deactivation
    Then no message is shown on the Users page
    And the user list still shows "Ruwan" as "Active" after it is reopened

  @M2-UI-04
  Scenario: Confirming the Deactivate dialog deactivates the client
    Given a registered client "Ruwan"
    And the admin is logged in to the Admin App
    When the admin chooses to deactivate "Ruwan" in the user list
    And the admin confirms the deactivation
    Then the Users page shows the success message "User deactivated successfully."
    And the user list shows "Ruwan" as "Inactive" in grey with only the action "Activate"

  @M2-UI-05
  Scenario: Activating an Inactive client needs no confirmation
    Given a registered client "Ruwan"
    And the client "Ruwan" has been deactivated
    And the admin is logged in to the Admin App
    When the admin activates "Ruwan" in the user list
    Then the Users page shows the success message "User activated successfully."
    And no confirmation was asked for
    And the user list shows "Ruwan" as "Active" in green with only the action "Deactivate"

  @M2-UI-06
  Scenario: A client who is deactivated while logged in is logged out on the next action
    Given a registered client "Nadee"
    And the client "Nadee" is logged in to the Client App
    And the client "Nadee" has been deactivated
    When the client chooses My Purchases in the header
    Then the client is logged out to the Client login page with the message "Your account is inactive. Please contact support."
