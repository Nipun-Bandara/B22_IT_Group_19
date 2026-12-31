@ui
Feature: Client App header
  The header follows the login state on every Client App page (SRS 7.1).

  @M1-UI-13
  Scenario: A guest sees Login and Register in the header
    When a guest opens the Registration page
    Then the header shows only the guest links Login and Register
    When a guest opens the Plant Catalog
    Then the header shows only the guest links Login and Register
    When the guest clicks Register in the header
    Then the Registration page is shown

  @M1-UI-14
  Scenario: A client sees their own header until they log out
    When the default client logs in on the Client login page
    Then the header shows the username of the default client, My Purchases and Logout
    When the client logs out from the header
    Then the Plant Catalog is shown with the message "You have been logged out successfully."
    And the header shows only the guest links Login and Register

  @M1-UI-15
  Scenario: The root address of the Client App opens the Plant Catalog
    When a guest opens the root address of the Client App
    Then the Plant Catalog is shown
