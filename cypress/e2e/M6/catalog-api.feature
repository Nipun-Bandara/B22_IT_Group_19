@api
Feature: Plant catalog API
  Guests browse the plant catalog through the Client Public API without a token (SRS 4.8, 7.3).

  @M6-API-01
  Scenario: The first catalog page holds 12 of 15 matching plants
    Given a main category "Indoor"
    And a sub-category "Mixed" under "Indoor"
    And these plants in "Mixed", named with a tag unique to this scenario:
      | name                | price | quantity |
      | Boston Fern         | 25.50 | 0        |
      | Bird Nest Fern      | 30.00 | 1        |
      | Maidenhair Fern     | 18.75 | 4        |
      | Staghorn Fern       | 45.00 | 5        |
      | Aloe Vera           | 12.50 | 10       |
      | Jade Plant          | 15.00 | 20       |
      | Echeveria           | 9.99  | 7        |
      | Zebra Haworthia     | 11.00 | 3        |
      | Red Rose            | 8.00  | 50       |
      | White Rose          | 8.50  | 2        |
      | Yellow Rose         | 7.25  | 15       |
      | Climbing Rose       | 22.00 | 6        |
      | Miniature Rose      | 6.00  | 9        |
      | Damask Rose         | 19.90 | 12       |
      | 100% Organic_Cactus | 5.00  | 8        |
    When a guest searches the catalog for the scenario tag
    Then the response is successful with message "Plants retrieved successfully"
    And the catalog is on page 1 of 2 with page size 12 and 15 plants in total
    And the page lists 12 plants

  @M6-API-02
  Scenario: A page number after the last page returns an empty list
    When a guest requests catalog page 2147483647
    Then the response status is 200
    And the response is successful with message "Plants retrieved successfully"
    And the page lists 0 plants

  @M6-API-03
  Scenario: Catalog page 0 is rejected
    When a guest requests catalog page 0
    Then the response status is 400
    And the response is an error with message "Page must be 1 or greater"

  @M6-API-04
  Scenario: Upper-case sort direction DESC is rejected
    When a guest requests the catalog with sort direction "DESC"
    Then the response status is 400
    And the response is an error with message "Invalid sortDir value. Allowed: asc, desc"

  @M6-API-05
  Scenario: Filtering by a main category returns the plants of all its sub-categories
    Given a main category "Indoor"
    And a sub-category "Ferns" under "Indoor"
    And a sub-category "Succulents" under "Indoor"
    And a main category "Outdoor"
    And a sub-category "Roses" under "Outdoor"
    And these plants in "Ferns":
      | name            | price | quantity |
      | Boston Fern     | 25.50 | 0        |
      | Bird Nest Fern  | 30.00 | 1        |
      | Maidenhair Fern | 18.75 | 4        |
      | Staghorn Fern   | 45.00 | 5        |
    And these plants in "Succulents":
      | name                | price | quantity |
      | Aloe Vera           | 12.50 | 10       |
      | Jade Plant          | 15.00 | 20       |
      | Echeveria           | 9.99  | 7        |
      | Zebra Haworthia     | 11.00 | 3        |
      | 100% Organic_Cactus | 5.00  | 8        |
    And these plants in "Roses":
      | name     | price | quantity |
      | Red Rose | 8.00  | 50       |
    When a guest filters the catalog by "Indoor" with page size 100
    Then the response status is 200
    And the catalog is on page 1 of 1 with page size 100 and 9 plants in total
    And every listed plant belongs to "Ferns" or "Succulents"
