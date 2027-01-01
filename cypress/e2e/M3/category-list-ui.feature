@ui
Feature: Admin category list page
  The admin finds, sorts and deletes categories on the Category List page (SRS 6.3.1).

  Background:
    Given the admin is logged in to the Admin App
    And these categories, named with a tag unique to this scenario:
      | name    | parent  |
      | Indoor  |         |
      | Outdoor |         |
      | Herbs   |         |
      | Bonsai  |         |
      | Top_10  |         |
      | Ferns   | Indoor  |
      | Cactus  | Indoor  |
      | Roses   | Outdoor |
      | Palms   | Outdoor |
      | Juniper | Bonsai  |
      | Lilies  | Outdoor |

  @M3-UI-01
  Scenario: The list shows 10 categories per page, in ascending ID order
    When the admin searches the category list for the scenario tag
    Then the category list shows exactly these categories, in order:
      | name    | parent  |
      | Indoor  | —       |
      | Outdoor | —       |
      | Herbs   | —       |
      | Bonsai  | —       |
      | Top_10  | —       |
      | Ferns   | Indoor  |
      | Cactus  | Indoor  |
      | Roses   | Outdoor |
      | Palms   | Outdoor |
      | Juniper | Bonsai  |
    And every listed category has an Edit and a Delete action
    When the admin goes to page 2 of the category list
    Then the category list shows exactly these categories, in order:
      | name   | parent  |
      | Lilies | Outdoor |

  @M3-UI-02
  Scenario: Filtering by a parent shows only its sub-categories
    When the admin filters the category list by the parent "Outdoor"
    Then the category list shows exactly these categories, in order:
      | name   | parent  |
      | Roses  | Outdoor |
      | Palms  | Outdoor |
      | Lilies | Outdoor |

  @M3-UI-03
  Scenario: Sorting by Parent in ascending order lists the main categories first
    Given the admin searches the category list for the scenario tag
    When the admin sorts the category list by Parent
    Then the category list shows exactly these categories, in order:
      | name    | parent  |
      | Indoor  | —       |
      | Outdoor | —       |
      | Herbs   | —       |
      | Bonsai  | —       |
      | Top_10  | —       |
      | Juniper | Bonsai  |
      | Ferns   | Indoor  |
      | Cactus  | Indoor  |
      | Roses   | Outdoor |
      | Palms   | Outdoor |
    When the admin goes to page 2 of the category list
    Then the category list shows exactly these categories, in order:
      | name   | parent  |
      | Lilies | Outdoor |

  @M3-UI-04
  Scenario: A search without a match shows "No category found"
    When the admin searches the category list for a name that no category has
    Then the category list is empty with the message "No category found"

  @M3-UI-14
  Scenario: An empty category is deleted only after the deletion is confirmed
    Given the admin searches the category list for the scenario tag
    And the admin goes to page 2 of the category list
    When the admin chooses to delete "Lilies" in the category list
    Then the admin is asked to confirm the deletion of the category "Lilies"
    And the category "Lilies" still exists
    When the admin confirms the deletion of the category
    Then the category list page shows the success message "Category deleted successfully"
    And the category list summary reads "Showing 1–10 of 10 categories"
    And the category "Lilies" no longer exists

  @M3-UI-15
  Scenario: A main category with 2 sub-categories cannot be deleted
    Given the admin searches the category list for the scenario tag
    When the admin chooses to delete "Indoor" in the category list
    And the admin confirms the deletion of the category
    Then the category list page shows the error message "Category cannot be deleted because it has 2 sub-categories."
    And the category "Indoor" still exists
    And "Ferns" is in the category list with the parent "Indoor"
    And "Cactus" is in the category list with the parent "Indoor"
