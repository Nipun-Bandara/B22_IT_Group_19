@ui
Feature: Purchase flow
  A completed purchase is shown in the Client's My Purchases and in the Admin Sales list (SRS 7.5, 7.6, 6.5.1).

  Background:
    Given the admin has an API token
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"
    And a registered client "Nimal"
    And the client "Nimal" is logged in to the Client App

  @M6-UI-14
  Scenario: A successful purchase opens My Purchases with the new purchase
    Given a plant "Aloe Vera" in "Succulents" with price 12.50 and quantity 10
    When the client opens the Buy Plant page of "Aloe Vera"
    And the client confirms a purchase of 2
    Then the client is taken to My Purchases with the message "Purchase completed successfully."
    And My Purchases lists "Aloe Vera" with quantity "2", unit price "12.50" and total "25.00"

  @M6-UI-15
  Scenario: A Client purchase appears in the Admin Sales list
    Given a plant "Echeveria" in "Succulents" with price 9.99 and quantity 7
    When the client opens the Buy Plant page of "Echeveria"
    And the client confirms a purchase of 1
    And the client is taken to My Purchases with the message "Purchase completed successfully."
    And the admin is logged in to the Admin App
    And the admin opens the Sales page and searches for "Echeveria"
    Then the only sale listed is "Echeveria" with quantity "1", total price "9.99" and customer "Nimal"
