@api
Feature: Sales list and delete API
  The admin lists, filters and deletes sales, and a deleted sale goes back into stock (SRS 4.9, 6.5.1, 6.5.2).

  Background:
    Given the admin has an API token
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"

  @M5-API-10
  Scenario: The sales list needs a token
    When the sales list is requested without a token
    Then the response status is 401
    And the response is an error with message "Authentication required"
    And the response has no data

  @M5-API-11
  Scenario: The customer type CLIENT lists Client purchases only
    Given these plants in "Succulents", named with a tag unique to this scenario:
      | name      | price | quantity |
      | Aloe Vera | 12.50 | 10       |
      | Rose Bush | 45.00 | 20       |
    And a registered client "Nimal"
    And the admin has already sold 2 of "Rose Bush"
    And the client "Nimal" has already bought 1 of "Aloe Vera"
    When the admin requests this scenario's sales with customer type "CLIENT"
    Then the response status is 200
    And the response is successful with message "Sales retrieved successfully"
    And the response lists only the sale of 1 "Aloe Vera" to "Nimal" for 12.50

  @M5-API-12
  Scenario: A sold-date range that starts after it ends is refused
    When the admin requests the sales from "2026-11-25" to "2026-11-24"
    Then the response status is 400
    And the response is an error with message "soldFrom must be on or before soldTo"
    And the response has no data

  @M5-API-13
  Scenario: The in-stock list holds only plants in stock, sorted by name
    Given these plants in "Succulents", named with a tag unique to this scenario:
      | name        | price | quantity |
      | Rose Bush   | 45.00 | 18       |
      | Cactus Mini | 8.00  | 0        |
      | Jade Plant  | 25.00 | 3        |
      | Aloe Vera   | 12.50 | 9        |
    When the admin requests the in-stock plants
    Then the response status is 200
    And the response is successful with message "In-stock plants retrieved successfully"
    And the in-stock list holds exactly these of this scenario's plants, in order:
      | plant      | stock |
      | Aloe Vera  | 9     |
      | Jade Plant | 3     |
      | Rose Bush  | 18    |

  @M5-API-14 @known-bug @BUG-013 @BUG-003
  Scenario: Deleting a Client purchase restores the stock and removes it from My Purchases
    Given a plant "Aloe Vera" in "Succulents" with price 12.50 and quantity 10
    And a registered client "Nimal"
    And the client "Nimal" has an API token
    And the client "Nimal" has already bought 1 of "Aloe Vera"
    When the admin sends a delete request for the sale of "Aloe Vera"
    Then the response status is 200
    And the response is successful with message "Sale deleted successfully"
    And the response has no data
    And no sale of "Aloe Vera" is recorded
    And the stock of "Aloe Vera" is 10
    And My Purchases of the client is empty

  @M5-API-15
  Scenario: Deleting a sale that does not exist changes nothing
    Given a plant "Rose Bush" in "Succulents" with price 45.00 and quantity 20
    And an admin sale of 2 "Rose Bush" that has since been deleted
    And the admin has already sold 1 of "Rose Bush"
    When the admin sends a delete request for the sale of "Rose Bush" again
    Then the response status is 404
    And the response is an error with message "Sale not found"
    And 1 sale of "Rose Bush" is recorded
    And the stock of "Rose Bush" is 19
