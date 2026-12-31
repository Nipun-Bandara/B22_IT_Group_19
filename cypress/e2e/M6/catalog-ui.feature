@ui
Feature: Plant Catalog page
  Guests browse, search and filter the plant catalog in the Client App (SRS 7.3).

  @M6-UI-01
  Scenario: The catalog shows 12 plants per page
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
    When a guest searches the Plant Catalog page for the scenario tag
    Then the catalog page shows 12 plants
    And the catalog summary reads "Showing 1–12 of 15 plants"
    When the guest goes to catalog page 2
    Then the catalog page shows exactly these plants, in order:
      | White Rose      |
      | Yellow Rose     |
      | Zebra Haworthia |
    And the catalog summary reads "Showing 13–15 of 15 plants"

  @M6-UI-05
  Scenario: Search matches part of a plant name and ignores case
    Given a main category "Indoor"
    And a sub-category "Mixed" under "Indoor"
    And these plants in "Mixed", named with a tag unique to this scenario:
      | name            | price | quantity |
      | Boston Fern     | 25.50 | 0        |
      | Bird Nest Fern  | 30.00 | 1        |
      | Maidenhair Fern | 18.75 | 4        |
      | Staghorn Fern   | 45.00 | 5        |
      | Aloe Vera       | 12.50 | 10       |
      | Jade Plant      | 15.00 | 20       |
      | Red Rose        | 8.00  | 50       |
    When a guest searches the Plant Catalog page for "fern" among this scenario's plants
    Then the catalog page shows exactly these plants, in order:
      | Bird Nest Fern  |
      | Boston Fern     |
      | Maidenhair Fern |
      | Staghorn Fern   |

  @M6-UI-06
  Scenario: Filtering by a main category shows the plants of its sub-categories
    Given a main category "Indoor"
    And a sub-category "Ferns" under "Indoor"
    And a main category "Outdoor"
    And a sub-category "Roses" under "Outdoor"
    And these plants in "Ferns":
      | name        | price | quantity |
      | Boston Fern | 25.50 | 0        |
    And these plants in "Roses":
      | name           | price | quantity |
      | Red Rose       | 8.00  | 50       |
      | White Rose     | 8.50  | 2        |
      | Yellow Rose    | 7.25  | 15       |
      | Climbing Rose  | 22.00 | 6        |
      | Miniature Rose | 6.00  | 9        |
      | Damask Rose    | 19.90 | 12       |
    When a guest selects "All Outdoor" in the catalog category filter
    Then the catalog page shows exactly these plants, in order:
      | Climbing Rose  |
      | Damask Rose    |
      | Miniature Rose |
      | Red Rose       |
      | White Rose     |
      | Yellow Rose    |
