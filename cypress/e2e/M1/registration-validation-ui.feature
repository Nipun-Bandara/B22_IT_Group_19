@ui
Feature: Registration page validation
  Invalid details are rejected with a red message below the field and no account is created (SRS 7.2).

  @M1-UI-03
  Scenario: An empty form shows the required message below every field
    When a guest submits the empty registration form
    Then these registration errors are shown in red below their fields:
      | field            | message                      |
      | Full Name        | Full name is required        |
      | Email            | Email is required            |
      | Username         | Username is required         |
      | Password         | Password is required         |
      | Confirm Password | Please confirm your password |
    And the Registration page is shown

  @M1-UI-04
  Scenario: Full Name is trimmed before its length is checked
    When a guest registers with "  A  " as the "Full Name"
    Then the registration error "Full name must be between 2 and 50 characters" is shown in red below "Full Name"
    And no account is created with the entered email

  Scenario Outline: <field> is rejected when it <problem>
    When a guest registers with "<value>" as the "<field>"
    Then the registration error "<message>" is shown in red below "<field>"
    And no account is created with the entered email

    @M1-UI-05
    Examples:
      | field     | problem           | value                                               | message                                       |
      | Full Name | has 51 characters | AbcdefghijAbcdefghijAbcdefghijAbcdefghijAbcdefghijK | Full name must be between 2 and 50 characters |

    @M1-UI-06
    Examples:
      | field | problem                         | value        | message                            |
      | Email | has a 1-letter top-level domain | kamal@mail.c | Please enter a valid email address |

    @M1-UI-07
    Examples:
      | field    | problem           | value    | message                                                    |
      | Username | contains a hyphen | kamal-01 | Username can only contain letters, numbers and underscores |

  Scenario Outline: The password is rejected when it <problem>
    When a guest registers with the password "<password>" confirmed as "<confirmation>"
    Then the registration error "<message>" is shown in red below "<field>"
    And no account is created with the entered email

    @M1-UI-08
    Examples:
      | problem          | password | confirmation | field    | message                                      |
      | has 7 characters | Kamal@1  | Kamal@1      | Password | Password must be between 8 and 20 characters |

    @M1-UI-09
    Examples:
      | problem                 | password   | confirmation | field    | message                                                                                 |
      | has no uppercase letter | kamal@2026 | kamal@2026   | Password | Password must contain at least one uppercase letter, one lowercase letter and one number |

    @M1-UI-10
    Examples:
      | problem                                    | password   | confirmation | field            | message                |
      | differs from its confirmation only in case | Kamal@2026 | kamal@2026   | Confirm Password | Passwords do not match |

  @M1-UI-11
  Scenario: The username of an inactive client stays reserved, whatever its case
    Given the admin has an API token
    And a registered client "sunil"
    And the admin has deactivated the client "sunil"
    When a guest registers with the username of "sunil" starting with a capital letter
    Then the registration error "Username is already taken" is shown in red below "Username"
    And no account is created with the entered email
