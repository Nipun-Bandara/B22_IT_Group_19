@ui
Feature: Plant Details page
  Guests open a plant from the catalog to see its details, and an unknown plant shows "Plant not found" (SRS 7.4).

  Background:
    Given the admin has an API token
    And a main category "Indoor"
    And a sub-category "Ferns" under "Indoor"

  @M6-UI-07
  Scenario: Clicking a plant name opens its Plant Details page
    Given a plant "Bird Nest Fern" in "Ferns" with price 30.00 and quantity 1
    When a guest opens "Bird Nest Fern" from the Plant Catalog
    Then the Plant Details page of "Bird Nest Fern" is shown
    And the category shown is "Indoor > Ferns"
    And the price shown is "30.00"
    And the details show the "Only 1 left" badge in orange
    And the Buy button on the details is enabled

  @M6-UI-08
  Scenario: An unknown plant ID shows "Plant not found"
    Given a plant id that no longer exists in "Ferns"
    When a guest opens the Plant Details page of the plant that no longer exists
    Then the page shows "Plant not found" with the text "The plant may have been removed or the link is incorrect."
