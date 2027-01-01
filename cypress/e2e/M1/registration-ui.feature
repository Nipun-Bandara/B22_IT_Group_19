@ui
Feature: Registration page
  Guests create a Client account on the Registration page and then log in (SRS 7.2).

  @M1-UI-01
  Scenario: The Registration page shows mandatory fields, masks passwords and links to login
    When a guest opens the Registration page
    Then these mandatory fields are shown:
      | Full Name        |
      | Email            |
      | Username         |
      | Password         |
      | Confirm Password |
    When the guest enters "Kamal@2026" as the password and its confirmation
    Then both password fields hold "Kamal@2026" but mask it
    When the guest follows the "Already have an account? Log in" link
    Then the Client login page opens

  @M1-UI-02
  Scenario: A registered guest is sent to log in and can use the new account
    When a guest registers with valid details
    Then the Client login page opens with the message "Registration successful. Please log in."
    And the header shows only the guest links Login and Register
    When the new client logs in
    Then the Plant Catalog is shown
    And the header shows the username of the new client, My Purchases and Logout

  @M1-UI-12
  Scenario: A logged-in client is redirected from Registration to the Plant Catalog
    Given the default client is logged in to the Client App
    When the logged-in client opens the Registration page
    Then the Plant Catalog is shown
    And the registration form is not shown
