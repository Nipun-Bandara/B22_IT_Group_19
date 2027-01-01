@api
Feature: User Management API
  The Admin lists, activates and deactivates Client accounts, and deactivation ends a Client's tokens (SRS 4.2, 6.6).

  Background:
    Given the admin has an API token
    And a registered client "Dinesh"

  @M2-API-01
  Scenario: The user list returns only clients, newest first, by default
    Given a registered client "Kasun"
    When the admin requests the user list
    Then the response status is 200
    And the response is successful with message "Users retrieved successfully"
    And the response is page 1 with page size 10
    And every listed user is a client, newest first
    And "Kasun" is listed before "Dinesh"

  @M2-API-02
  Scenario: An Active client can be deactivated only once
    When the admin sends a deactivate request for "Dinesh"
    Then the response status is 200
    And the response is successful with message "User deactivated successfully."
    And the response shows "Dinesh" as "INACTIVE"
    And "Dinesh" is the only user found by username with the status filter "INACTIVE"
    When the admin sends a deactivate request for "Dinesh"
    Then the response status is 409
    And the response is an error with message "User is already inactive"

  @M2-API-03
  Scenario: Activating an already Active client is rejected
    When the admin sends an activate request for "Dinesh"
    Then the response status is 409
    And the response is an error with message "User is already active"
    And "Dinesh" is the only user found by username with the status filter "ACTIVE"

  @M2-API-04
  Scenario: The Admin account cannot be deactivated
    When the admin sends a deactivate request for the Admin account
    Then the response status is 404
    And the response is an error with message "User not found"
    When the admin requests the user list
    Then the response status is 200

  @M2-API-05
  Scenario: A client's token stops working after deactivation
    Given the client "Dinesh" has an API token
    When the client requests My Purchases
    Then the response status is 200
    When the client "Dinesh" has been deactivated
    And the client requests My Purchases
    Then the response status is 401
    And the response is an error with message "Your account is inactive. Please contact support."

  @M2-API-06
  Scenario: A token from before deactivation stays invalid after reactivation
    Given the client "Dinesh" has an API token
    And the client "Dinesh" has been deactivated
    When the admin sends an activate request for "Dinesh"
    Then the response is successful with message "User activated successfully."
    And the response shows "Dinesh" as "ACTIVE"
    When the client requests My Purchases
    Then the response status is 401
    And the response is an error with message "Invalid or expired token"

  @M2-API-06
  Scenario: A reactivated client can log in again and still has the purchase history
    Given these plants for sale:
      | name         | price | quantity |
      | Spider Plant | 95.00 | 10       |
    And these purchases are made, one after another:
      | client | quantity | plant        |
      | Dinesh | 1        | Spider Plant |
    And the client "Dinesh" has been deactivated
    When the admin sends an activate request for "Dinesh"
    Then the response status is 200
    When the client "Dinesh" has an API token
    And the client requests My Purchases
    Then the response status is 200
    And the response includes the purchase of 1 "Spider Plant" at 95.00 each and 95.00 in total
