@ui
Feature: Dashboard page
  The Dashboard shows summary counts that match the list pages (SRS 6.2).

  @M2-UI-07
  Scenario: The Dashboard shows every summary figure and is highlighted in the menu
    Given the admin is logged in to the Admin App
    When the admin goes from the Users page to the Dashboard with the menu
    Then the Dashboard shows these figures with their current values:
      | card         | figure          |
      | Categories   | Main categories |
      | Categories   | Sub-categories  |
      | Plants       | Total plants    |
      | Plants       | Low stock       |
      | Sales        | Total sales     |
      | Sales        | Total revenue   |
      | Client Users | Total           |
      | Client Users | Active          |
      | Client Users | Inactive        |
    And "Dashboard" is highlighted as the current page in the menu

  @M2-UI-08
  Scenario Outline: The "<figure>" client count matches the user list filtered by "<status>"
    Given a registered client "Kasun"
    And a registered client "Amila"
    And the client "Amila" has been deactivated
    And the admin is logged in to the Admin App
    When the admin notes the Dashboard figures
    And the admin opens the user list
    And the admin filters the user list by status "<status>"
    Then the user list has as many users as the noted "<figure>" client count
    And the noted Total client count is the sum of Active and Inactive

    Examples:
      | status   | figure   |
      | All      | Total    |
      | Active   | Active   |
      | Inactive | Inactive |

  @M2-UI-09
  Scenario Outline: A new plant with quantity <quantity> raises Low stock by <low stock>
    Given the admin is logged in to the Admin App
    And the admin notes the Dashboard figures
    When the admin adds a plant with price 500.00 and quantity <quantity>
    Then the Dashboard figures have gone up by:
      | card   | figure       | increase    |
      | Plants | Total plants | 1           |
      | Plants | Low stock    | <low stock> |

    Examples:
      | quantity | low stock |
      | 0        | 1         |
      | 4        | 1         |
      | 5        | 0         |

  @M2-UI-10
  Scenario: Sales total and revenue include Admin sales and Client purchases
    Given these plants for sale:
      | name         | price  | quantity |
      | Rubber Plant | 150.00 | 10       |
      | Peace Lily   | 75.50  | 10       |
    And a registered client "Kumari"
    And the admin is logged in to the Admin App
    And the admin notes the Dashboard figures
    When the admin makes a sale of 2 "Rubber Plant"
    And these purchases are made, one after another:
      | client | quantity | plant      |
      | Kumari | 1        | Peace Lily |
    Then the Dashboard figures have gone up by:
      | card  | figure        | increase |
      | Sales | Total sales   | 2        |
      | Sales | Total revenue | 375.50   |
    And the Total revenue is shown with two decimal places
