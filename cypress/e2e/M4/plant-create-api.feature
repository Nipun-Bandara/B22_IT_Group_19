@api
Feature: Create plant API
  Only an admin can create a plant, and every field is checked before it is saved (SRS 4.2, 4.5 to 4.7, 6.4.2).

  Background:
    Given the admin has an API token
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"

  Scenario Outline: A plant with <case> is created
    When the admin sends a new plant "<name>" in "Succulents" with price <price> and quantity <quantity>
    Then the response status is 201
    And the response is successful with message "Plant created successfully"
    And the response holds the new plant in "Succulents" with price <price> and quantity <quantity>
    And the plant is saved with the values in the response

    @M4-API-01
    Examples: All fields filled
      | case             | name      | price | quantity |
      | all fields valid | Aloe Vera | 12.5  | 20       |

    @M4-API-02
    Examples: Price, the maximum
      | case           | name          | price    | quantity |
      | price 10000.00 | Golden Bonsai | 10000.00 | 5        |

    @M4-API-05
    Examples: Price, the minimum
      | case       | name        | price | quantity |
      | price 0.01 | Tiny Cactus | 0.01  | 5        |

  Scenario Outline: A plant with <case> is refused
    When the admin sends a new plant "<name>" in "Succulents" with price <price> and quantity <quantity>
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field   | message   |
      | <field> | <message> |
    And no plant is saved in "Succulents"

    @M4-API-03
    Examples: Price, just above the maximum
      | case           | name          | price    | quantity | field | message                      |
      | price 10000.01 | Silver Bonsai | 10000.01 | 5        | price | Price cannot exceed 10000.00 |

    @M4-API-04 @known-bug @BUG-009
    Examples: Price, just below the minimum
      | case    | name        | price | quantity | field | message                      |
      | price 0 | Free Cactus | 0     | 5        | price | Price must be greater than 0 |

    @M4-API-06
    Examples: Price, 3 decimal places
      | case         | name       | price  | quantity | field | message                                  |
      | price 10.555 | Jade Plant | 10.555 | 5        | price | Price can have at most 2 decimal places |

    @M4-API-07
    Examples: Price, not a number
      | case                    | name       | price | quantity | field | message                |
      | the text "abc" as price | Hoya Plant | "abc" | 5        | price | Price must be a number |

    @M4-API-08
    Examples: Quantity, a decimal
      | case         | name       | price | quantity | field    | message                         |
      | quantity 2.5 | Money Tree | 15.00 | 2.5      | quantity | Quantity must be a whole number |

    @M4-API-09
    Examples: Quantity, just below the minimum
      | case        | name         | price | quantity | field    | message                     |
      | quantity -1 | Rubber Plant | 18.00 | -1       | quantity | Quantity cannot be negative |

  @M4-API-10
  Scenario: A plant without a name is refused
    When the admin sends a new plant without a name in "Succulents"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field | message                |
      | name  | Plant name is required |
    And no plant is saved in "Succulents"

  @M4-API-11
  Scenario: A plant cannot be created directly under a main category
    When the admin sends a new plant "Areca Palm" in "Indoor" with price 30.00 and quantity 5
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field      | message                         |
      | categoryId | Category must be a sub-category |
    And no plant is saved in "Indoor"

  @M4-API-12
  Scenario: A plant cannot be created without a token
    When a new plant is sent to "Succulents" without a token
    Then the response status is 401
    And the response is an error with message "Authentication required"
    And no plant is saved in "Succulents"

  @M4-API-13
  Scenario: A client cannot create a plant
    Given the default client has an API token
    When a new plant is sent to "Succulents" with the client token
    Then the response status is 403
    And the response is an error with message "You do not have permission to access this resource"
    And no plant is saved in "Succulents"

  @M4-API-21
  Scenario: A name of 2 emoji is shorter than 3 characters and is refused
    When the admin sends a new plant with a name of 2 emoji in "Succulents"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field | message                                        |
      | name  | Plant name must be between 3 and 25 characters |
    And no plant is saved in "Succulents"
