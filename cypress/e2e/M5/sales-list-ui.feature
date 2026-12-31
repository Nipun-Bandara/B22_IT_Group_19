@ui
Feature: Admin Sales page
  The admin finds, sorts and deletes Admin sales and Client purchases on the Sales page (SRS 6.5.1).

  Background:
    Given the admin is logged in to the Admin App
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"
    And a registered client "Nimal"
    And these plants in "Succulents", named with a tag unique to this scenario:
      | name      | price | quantity |
      | Aloe Vera | 12.50 | 10       |
      | Rose Bush | 45.00 | 20       |
    And the admin has already sold 2 of "Rose Bush"
    And the client "Nimal" has already bought 1 of "Aloe Vera"

  @M5-UI-01
  Scenario: Admin sales and Client purchases are listed with the newest first
    When the admin views this scenario's sales on the Sales page
    Then the sales table has the columns "Plant, Quantity, Total price, Sold date, Customer, Actions"
    And the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |
      | Rose Bush | 2        | 90.00       | Admin    |
    And the sale of "Aloe Vera" shows its sold date in Sri Lanka time and a Delete button
    And the sale of "Rose Bush" shows its sold date in Sri Lanka time and a Delete button
    And the Sales page has a "Sell Plant" button and "Sales" is highlighted in the menu

  @M5-UI-02
  Scenario: Searching for "ADMIN" finds the sales made by the admin
    When the admin searches all sales for "ADMIN"
    Then the sale of "Aloe Vera" is not listed
    And the Sales page lists this sale among others:
      | plant     | quantity | total price | customer |
      | Rose Bush | 2        | 90.00       | Admin    |

  @M5-UI-03
  Scenario: Searching for a part of a plant name in another letter case finds its sales only
    When the admin searches the sales for a part of the name of "Aloe Vera" in upper case
    Then the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |

  @M5-UI-04
  Scenario: The customer type filter starts at "All" and "Client" shows Client purchases only
    When the admin views this scenario's sales on the Sales page
    Then the customer type filter is "All"
    And the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |
      | Rose Bush | 2        | 90.00       | Admin    |
    When the admin filters the sales by customer type "Client"
    Then the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |

  @M5-UI-05
  Scenario: A sold-date range of one day includes the sales of that day
    When the admin filters this scenario's sales from today to today in Sri Lanka
    Then the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |
      | Rose Bush | 2        | 90.00       | Admin    |

  @M5-UI-06
  Scenario: A "Sold from" date after the "Sold to" date is refused and the results stay
    Given the admin views this scenario's sales on the Sales page
    When the admin filters the sales from "2026-11-25" to "2026-11-24"
    Then the message '"Sold to" must be on or after "Sold from"' is shown in red below the Sold to field
    And the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |
      | Rose Bush | 2        | 90.00       | Admin    |

  @M5-UI-07
  Scenario: A search without matching sales shows "No sales found"
    When the admin searches the sales for a name that no plant or customer has
    Then the sales list is empty with the message "No sales found"

  # The third sale makes the order by total price different from the default order and from the order by name or quantity.
  @M5-UI-08
  Scenario: Sorting by Total price lists the lowest total first
    Given these plants in "Succulents", named with a tag unique to this scenario:
      | name   | price  | quantity |
      | Bonsai | 100.00 | 5        |
    And the admin has already sold 1 of "Bonsai"
    And the admin views this scenario's sales on the Sales page
    When the admin sorts the sales by "Total price"
    Then the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |
      | Rose Bush | 2        | 90.00       | Admin    |
      | Bonsai    | 1        | 100.00      | Admin    |

  @M5-UI-14
  Scenario: Deleting a sale after confirmation returns the quantity to stock
    Given the admin views this scenario's sales on the Sales page
    When the admin chooses to delete the sale of "Rose Bush"
    Then the admin is asked to confirm deleting the sale of 2 "Rose Bush" to "Admin"
    When the admin confirms the deletion of the sale
    Then the Sales page shows the success message "Sale deleted successfully"
    And the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |
    When the admin finds "Rose Bush" in the plant list
    Then the plant list shows "Rose Bush" with quantity 20 and no "Low" badge

  @M5-UI-15
  Scenario: A new plant price does not change the sales already made
    When the admin changes the price of "Rose Bush" to "50.00" on the Edit Plant page
    Then the plant list page shows the success message "Plant updated successfully"
    When the admin views this scenario's sales on the Sales page
    Then the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Aloe Vera | 1        | 12.50       | Nimal    |
      | Rose Bush | 2        | 90.00       | Admin    |
