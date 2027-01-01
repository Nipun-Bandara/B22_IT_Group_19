@api
Feature: My Purchases API
  Clients read only their own purchases, at the price they paid (SRS 7.6).

  @M2-API-11 @known-bug @BUG-003
  Scenario: A client gets only their own purchases, newest first, by default
    Given these plants for sale:
      | name        | price  | quantity |
      | ZZ Plant    | 350.00 | 10       |
      | Boston Fern | 500.00 | 10       |
      | Aloe Vera   | 12.50  | 10       |
    And a registered client "Kavindu"
    And a registered client "Nimal"
    And these purchases are made, one after another:
      | client  | quantity | plant       |
      | Kavindu | 1        | ZZ Plant    |
      | Kavindu | 2        | Boston Fern |
      | Nimal   | 1        | Aloe Vera   |
    And the client "Kavindu" has an API token
    When the client requests My Purchases
    Then the response status is 200
    And the response is successful with message "Purchases retrieved successfully"
    And the response is page 1 with page size 10
    And the response lists exactly these purchases, in order:
      | plant       | quantity | unit price | total price |
      | Boston Fern | 2        | 500.00     | 1000.00     |
      | ZZ Plant    | 1        | 350.00     | 350.00      |

  @M2-API-12 @known-bug @BUG-003
  Scenario: My Purchases can be sorted by total price, lowest first
    Given these plants for sale:
      | name        | price  | quantity |
      | ZZ Plant    | 350.00 | 10       |
      | Boston Fern | 500.00 | 10       |
    And a registered client "Kavindu"
    And these purchases are made, one after another:
      | client  | quantity | plant       |
      | Kavindu | 1        | ZZ Plant    |
      | Kavindu | 2        | Boston Fern |
    And the client "Kavindu" has an API token
    When the client requests My Purchases sorted by "totalPrice" in "asc" order
    Then the response status is 200
    And the response lists exactly these purchases, in order:
      | plant       | quantity | unit price | total price |
      | ZZ Plant    | 1        | 350.00     | 350.00      |
      | Boston Fern | 2        | 500.00     | 1000.00     |

  @M2-API-13
  Scenario: A sort field that My Purchases does not support is rejected
    Given a registered client "Kavindu"
    And the client "Kavindu" has an API token
    When the client requests My Purchases sorted by "price" in "asc" order
    Then the response status is 400
    And the response is an error with message "Invalid sortBy value. Allowed: purchaseDate, plantName, quantity, totalPrice"

  @M2-API-14
  Scenario: The unit price stays at the price paid after a price change
    Given these plants for sale:
      | name          | price  | quantity |
      | Anthurium Red | 800.00 | 10       |
    And a registered client "Isuru"
    And the client "Isuru" has an API token
    When the client buys 2 of "Anthurium Red"
    Then the response status is 201
    And the purchase is recorded as 2 of "Anthurium Red" at 800.00 each and 1600.00 in total
    When the admin changes the price of "Anthurium Red" to 950.00
    And the client requests My Purchases
    Then the response includes the purchase of 2 "Anthurium Red" at 800.00 each and 1600.00 in total

  @M2-API-15
  Scenario: An admin token cannot read Client purchases
    Given the admin has an API token
    When My Purchases is requested with the admin token
    Then the response status is 403
    And the response is an error with message "You do not have permission to access this resource"
    And the response has no data
