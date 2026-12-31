@api
Feature: Buy Plant API
  A logged-in client buys plants through the Client Protected API (SRS 4.2, 7.5).

  Background:
    Given the admin has an API token
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"

  @M6-API-09
  Scenario: A guest cannot get the Buy Plant data
    Given a plant "Aloe Vera" in "Succulents" with price 12.50 and quantity 10
    When a guest requests the Buy Plant data of "Aloe Vera"
    Then the response status is 401
    And the response is an error with message "Authentication required"

  @M6-API-10 @known-bug @BUG-013
  Scenario: Buying 3 units reduces the stock by 3
    Given a plant "Echeveria" in "Succulents" with price 9.99 and quantity 7
    And the default client has an API token
    When the client buys 3 of "Echeveria"
    Then the response status is 201
    And the response is successful with message "Purchase completed successfully."
    And the purchase is recorded as 3 of "Echeveria" at 9.99 each and 29.97 in total
    And the Buy Plant data shows 4 of "Echeveria" available

  @M6-API-11
  Scenario: A quantity above the stock is rejected and the stock does not change
    Given a plant "Maidenhair Fern" in "Succulents" with price 18.75 and quantity 4
    And the default client has an API token
    When the client buys 5 of "Maidenhair Fern"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                         |
      | quantity | Only 4 items available in stock |
    And the Buy Plant data shows 4 of "Maidenhair Fern" available

  @M6-API-12
  Scenario: An out-of-stock plant cannot be bought
    Given a plant "Boston Fern" in "Succulents" with price 25.50 and quantity 0
    And the default client has an API token
    When the client buys 1 of "Boston Fern"
    Then the response status is 409
    And the response is an error with message "This plant is out of stock"
    And the Buy Plant data shows 0 of "Boston Fern" available

  @M6-API-13
  Scenario: An admin token cannot buy a plant
    Given a plant "Aloe Vera" in "Succulents" with price 12.50 and quantity 10
    When the admin tries to buy 1 of "Aloe Vera" with the admin token
    Then the response status is 403
    And the response is an error with message "You do not have permission to access this resource"
    And the stock of "Aloe Vera" is 10

  @M6-API-14
  Scenario: An unknown plant and a zero quantity are both reported
    Given a plant id that no longer exists in "Succulents"
    And the default client has an API token
    When the client buys 0 of the plant that no longer exists
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                         |
      | plantId  | Plant not found                 |
      | quantity | Quantity must be greater than 0 |

  @M6-API-15 @known-bug @BUG-011
  Scenario: Deleting a sale never makes the stock negative
    Given a plant "Overflow Fern" in "Succulents" with price 2.00 and quantity 10
    And the default client has an API token
    And the client buys 1 of "Overflow Fern"
    When the admin sets the quantity of "Overflow Fern" to 2147483647
    And the admin deletes the client's purchase
    Then the Buy Plant data shows a stock of 0 or more for "Overflow Fern" and it is not out of stock
