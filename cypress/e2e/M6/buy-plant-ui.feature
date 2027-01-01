@ui
Feature: Buy Plant page
  Clients buy a plant on the Buy Plant page, and Guests must log in first (SRS 7.3, 7.5).

  Background:
    Given the admin has an API token
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"
    And a plant "Aloe Vera" in "Succulents" with price 12.50 and quantity 10

  @M6-UI-09
  Scenario: A guest who clicks Buy is sent to log in first
    When a guest clicks Buy on the catalog card for "Aloe Vera"
    Then the guest is sent to the Client login page to return to the Buy Plant page of "Aloe Vera"

  @M6-UI-10
  Scenario: The Buy Plant page starts with quantity 1
    Given a registered client "Nimal"
    And the client "Nimal" is logged in to the Client App
    When the client opens the Buy Plant page of "Aloe Vera"
    Then the Buy Plant page shows "Aloe Vera" at "12.50" with "10" available
    And the quantity is "1" and the Total Price is "12.50"

  Scenario Outline: The Total Price follows a quantity of <quantity>
    Given a registered client "Nimal"
    And the client "Nimal" is logged in to the Client App
    When the client opens the Buy Plant page of "Aloe Vera"
    And the client changes the quantity to <quantity>
    Then the Total Price is "<total>"

    @M6-UI-11
    Examples:
      | quantity | total |
      | 3        | 37.50 |

    @M6-UI-11 @known-bug @BUG-015
    Examples:
      | quantity | total  |
      | 10       | 125.00 |

  @M6-UI-12
  Scenario: An out-of-stock plant cannot be bought
    Given a plant "Boston Fern" in "Succulents" with price 25.50 and quantity 0
    And a registered client "Nimal"
    And the client "Nimal" is logged in to the Client App
    When the client opens the Buy Plant page of "Boston Fern"
    Then the banner "This plant is out of stock" is shown in yellow inside the card
    And Confirm Purchase is disabled

  @M6-UI-13
  Scenario: A quantity above the stock is rejected
    Given a registered client "Nimal"
    And the client "Nimal" is logged in to the Client App
    When the client opens the Buy Plant page of "Aloe Vera"
    And the client confirms a purchase of 11
    Then the quantity error "Only 10 items available in stock" is shown in red
    And the client stays on the Buy Plant page of "Aloe Vera"
    And the stock of "Aloe Vera" is 10
