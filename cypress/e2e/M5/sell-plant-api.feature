@api
Feature: Sell Plant API
  The admin sells plants within the available stock, and a refused sale never changes the stock (SRS 6.5.2).

  Background:
    Given the admin has an API token
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"

  @M5-API-01
  Scenario: A valid sale is recorded for the admin and reduces the stock
    Given a plant "Aloe Vera" in "Succulents" with price 12.50 and quantity 9
    When the admin sends a sale of 2 of "Aloe Vera"
    Then the response status is 201
    And the response is successful with message "Sale completed successfully"
    And the response holds an admin sale of 2 "Aloe Vera" at 12.50 each and 25.00 in total
    And 1 sale of "Aloe Vera" is recorded
    And the stock of "Aloe Vera" is 7

  @M5-API-02
  Scenario: The whole stock of a plant can be sold
    Given a plant "Jade Plant" in "Succulents" with price 25.00 and quantity 3
    When the admin sends a sale of 3 of "Jade Plant"
    Then the response status is 201
    And the response is successful with message "Sale completed successfully"
    And the response holds an admin sale of 3 "Jade Plant" at 25.00 each and 75.00 in total
    And the stock of "Jade Plant" is 0
    And "Jade Plant" is not in the in-stock list

  Scenario Outline: A sale with <problem> is refused
    Given a plant "Jade Plant" in "Succulents" with price 25.00 and quantity 3
    When the admin sends a sale of <quantity> of "Jade Plant"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message   |
      | quantity | <message> |
    And the stock of "Jade Plant" is 3
    And no sale of "Jade Plant" is recorded

    @M5-API-03
    Examples: Just above the stock of 3
      | problem                    | quantity | message                         |
      | a quantity above the stock | 4        | Only 3 items available in stock |

    @M5-API-04
    Examples: Just below the minimum of 1
      | problem         | quantity | message                         |
      | a quantity of 0 | 0        | Quantity must be greater than 0 |

    @M5-API-05
    Examples: Not a whole number
      | problem            | quantity | message                         |
      | a decimal quantity | 1.5      | Quantity must be a whole number |

  @M5-API-06
  Scenario: A plant that is out of stock cannot be sold
    Given a plant "Cactus Mini" in "Succulents" with price 8.00 and quantity 0
    When the admin sends a sale of 1 of "Cactus Mini"
    Then the response status is 409
    And the response is an error with message "This plant is out of stock"
    And the stock of "Cactus Mini" is 0
    And no sale of "Cactus Mini" is recorded

  @M5-API-07
  Scenario: A sale of a plant that does not exist is refused
    Given a plant id that no longer exists in "Succulents"
    When the admin sends a sale of 1 of the plant that no longer exists
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field   | message         |
      | plantId | Plant not found |

  @M5-API-08
  Scenario: A sale needs a plant and a quantity
    When the admin sends a sale without a plant or a quantity
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message              |
      | plantId  | Plant is required    |
      | quantity | Quantity is required |

  @M5-API-09
  Scenario: A client cannot create an admin sale
    Given a plant "Rose Bush" in "Succulents" with price 45.00 and quantity 18
    And the default client has an API token
    When a sale of 1 of "Rose Bush" is sent with the client token
    Then the response status is 403
    And the response is an error with message "You do not have permission to access this resource"
    And the stock of "Rose Bush" is 18
    And no sale of "Rose Bush" is recorded
