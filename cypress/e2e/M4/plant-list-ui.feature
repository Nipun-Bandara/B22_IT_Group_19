@ui
Feature: Admin plant list page
  The admin finds, checks and deletes plants on the Plant List page (SRS 6.4.1).

  Background:
    Given the admin is logged in to the Admin App
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"
    And a sub-category "Ferns" under "Indoor"

  @M4-UI-01
  Scenario: Plants are sorted by name in ascending order by default
    Given these plants in "Succulents":
      | name        | price | quantity |
      | Snake Plant | 25.00 | 10       |
      | Aloe Vera   | 12.50 | 20       |
      | Money Tree  | 15.00 | 8        |
    When the admin filters the plant list by the category "Succulents"
    Then the plant list shows exactly these plants, in order:
      | Aloe Vera   |
      | Money Tree  |
      | Snake Plant |

  @M4-UI-02
  Scenario: A plant with quantity 4 has a "Low" badge
    Given a plant "Boston Fern" in "Ferns" with price 18.00 and quantity 4
    When the admin finds "Boston Fern" in the plant list
    Then the plant list shows "Boston Fern" with quantity 4 and a "Low" badge

  @M4-UI-03 @known-bug @BUG-010
  Scenario: A plant with quantity 5 has no "Low" badge
    Given a plant "Peace Lily" in "Ferns" with price 20.00 and quantity 5
    When the admin finds "Peace Lily" in the plant list
    Then the plant list shows "Peace Lily" with quantity 5 and no "Low" badge

  @M4-UI-04
  Scenario: Filtering by a main category shows the plants of all its sub-categories only
    Given a main category "Outdoor"
    And a sub-category "Trees" under "Outdoor"
    And a plant "Snake Plant" in "Succulents" with price 25.00 and quantity 10
    And a plant "Boston Fern" in "Ferns" with price 18.00 and quantity 10
    And a plant "Olive Tree" in "Trees" with price 40.00 and quantity 10
    When the admin filters the plant list by all of "Indoor"
    Then the plant list shows exactly these plants, in order:
      | Boston Fern |
      | Snake Plant |

  @M4-UI-05
  Scenario: A plant list without plants shows "No plants found"
    When the admin searches the plant list for a name that no plant has
    Then the plant list is empty with the message "No plants found"

  @M4-UI-06
  Scenario: A plant without sales is removed after the deletion is confirmed
    Given a plant "Pothos" in "Ferns" with price 9.00 and quantity 10
    When the admin deletes "Pothos" from the plant list and confirms
    Then the plant list page shows the success message "Plant deleted successfully"
    And "Pothos" is no longer in the plant list

  @M4-UI-07
  Scenario: A plant with sales records cannot be deleted
    Given a plant "Snake Plant" in "Succulents" with price 25.00 and quantity 10
    And the admin has already sold 1 of "Snake Plant"
    When the admin deletes "Snake Plant" from the plant list and confirms
    Then the plant list page shows the error message "Plant cannot be deleted because it has sales records."
    And "Snake Plant" is still in the plant list
