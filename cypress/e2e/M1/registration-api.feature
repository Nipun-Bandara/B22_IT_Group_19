@api
Feature: Registration API
  Registration always creates an active Client account (SRS 4.3, 7.2).

  @M1-API-01 @known-bug @BUG-001
  Scenario: A valid registration creates an active client who can log in
    When a valid registration is sent
    Then the response status is 201
    And the response is successful with message "Registration successful. Please log in."
    And the new account is an active client and no token is returned
    And the new client can log in to the Client App

  @M1-API-02 @known-bug @BUG-001
  Scenario: Extra fields cannot create an admin account
    When a registration is sent with the extra fields role "ADMIN", status "INACTIVE" and the id of the admin account
    Then the response status is 201
    And the new account is an active client and no token is returned
    And the admin account is unchanged
    And the new client is refused by the Admin App with "You are not authorized to access the Admin App."

  @M1-API-10
  Scenario: The same registration sent at the same moment creates one account
    When the same registration is sent 5 times at the same moment
    Then exactly 1 response is 201 with the message "Registration successful. Please log in."
    And exactly 1 account exists with the entered username
    And the other 4 responses are normal duplicate errors for the username and the email

  @M1-API-12
  Scenario: A registration that is not sent as JSON is rejected
    When a valid registration is sent with the Content-Type "text/plain"
    Then the response status is 415
    And the response is an error with message "Content-Type must be application/json"
    And no account is created with the entered email

  @M1-API-13
  Scenario: The registration endpoint does not support GET
    When the registration endpoint is called with GET
    Then the response status is 405
    And the response is an error with message "Method GET is not supported for this endpoint"
