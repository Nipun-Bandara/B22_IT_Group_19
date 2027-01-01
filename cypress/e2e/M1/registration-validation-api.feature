@api
Feature: Registration API validation
  The API enforces the registration rules, reports one message per field and checks uniqueness last (SRS 4.3, 4.7, 7.2).

  @M1-API-03
  Scenario: An empty body returns the required message of every field
    When a registration is sent with no fields
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field           | message                      |
      | fullName        | Full name is required        |
      | email           | Email is required            |
      | username        | Username is required         |
      | password        | Password is required         |
      | confirmPassword | Please confirm your password |
    And the response has no data

  @M1-API-04
  Scenario Outline: A username of <length> characters is rejected
    When a registration is sent with a username of <length> characters
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                                      |
      | username | Username must be between 4 and 20 characters |
    And no account is created with the entered email

    Examples:
      | length |
      | 3      |
      | 21     |

  @M1-API-04
  Scenario Outline: A username of <length> characters is accepted
    When a registration is sent with a username of <length> characters
    Then the response status is 201
    And the response is successful with message "Registration successful. Please log in."
    And exactly 1 account exists with the entered username

    Examples:
      | length |
      | 4      |
      | 20     |

  @M1-API-05
  Scenario: Only the first broken rule of a field is reported
    When a registration is sent with the username "ab!"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                                      |
      | username | Username must be between 4 and 20 characters |

  @M1-API-06
  Scenario: An email of 101 characters is rejected
    When a registration is sent with an email of 101 characters
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field | message                              |
      | email | Email must not exceed 100 characters |
    And no account is created with the entered email

  @M1-API-06
  Scenario: An email of 100 characters is accepted
    When a registration is sent with an email of 100 characters
    Then the response status is 201
    And the response is successful with message "Registration successful. Please log in."
    And the new account is an active client and no token is returned

  @M1-API-07
  Scenario: A taken username is rejected whatever its case and surrounding spaces
    Given a registered client "nimal"
    When a registration is sent with the username of "nimal" in capitals with spaces around it
    Then the response status is 409
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                   |
      | username | Username is already taken |
    And no account is created with the entered email

  @M1-API-08
  Scenario: The email of the admin account cannot be registered
    When a registration is sent with the email "ADMIN@qatraining.local"
    Then the response status is 409
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field | message                     |
      | email | Email is already registered |
    And exactly 0 accounts exist with the entered username

  @M1-API-09
  Scenario: A taken username is not reported until the other rules pass
    Given a registered client "nimal"
    When a registration is sent with the username of "nimal" and the password "Pass1"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                                      |
      | password | Password must be between 8 and 20 characters |
    And no account is created with the entered email

  @M1-API-11
  Scenario: A full name of one emoji counts as one character and is rejected
    When a registration is sent with the full name "😀"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                                       |
      | fullName | Full name must be between 2 and 50 characters |
    And no account is created with the entered email
