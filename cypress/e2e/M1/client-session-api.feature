@api
Feature: Client session API
  The default Client account can log in, and logging out ends the token (SRS 3.1, 4.2, 4.4).

  @M1-API-14
  Scenario: The default client logs in and gets the details shown in the header
    When the default client logs in through the API
    Then the response status is 200
    And the response is successful with message "Login successful"
    And a Bearer token is returned for an active client
    When the client requests their account details with the returned token
    Then the response is successful with message "Account details retrieved successfully"
    And the account details are:
      | username | user                  |
      | fullName | Test Client           |
      | email    | user@qatraining.local |

  @M1-API-15
  Scenario: Logging out makes the token invalid
    Given the default client has an API token
    When the client logs out through the API
    Then the response status is 200
    And the response is successful with message "You have been logged out successfully."
    And the response has no data
    When the client requests their account details with the same token
    Then the response status is 401
    And the response is an error with message "Invalid or expired token"
