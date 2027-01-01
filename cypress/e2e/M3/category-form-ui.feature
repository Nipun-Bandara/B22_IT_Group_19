@ui
Feature: Add and Edit Category pages
  The admin adds and edits categories, and invalid values are refused with a message below the field (SRS 6.3.2).

  Background:
    Given the admin is logged in to the Admin App
    And a main category "Indoor"

  @M3-UI-05
  Scenario: A category saved without a parent is a main category
    Given the admin goes from the category list to the Add Category page
    When the admin saves a new category "Mosses" without choosing a parent
    Then the category list page shows the success message "Category created successfully"
    And the new category is in the category list without a parent

  Scenario Outline: A category with <problem> is refused
    Given the admin is on the Add Category page
    When the admin tries to save a category named <name> with the parent "<parent>"
    Then the category form shows "<message>" in red below "Category Name"
    And the Add Category page stays open
    And no category named <name> is saved

    @M3-UI-06
    Examples: Required name, only spaces
      | problem                 | name  | parent | message                   |
      | a name of only 3 spaces | "   " | Indoor | Category name is required |

    @M3-UI-07
    Examples: Name length, just below the minimum of 3
      | problem            | name | parent               | message                                           |
      | a 2-character name | "Ab" | None (main category) | Category name must be between 3 and 10 characters |

  @M3-UI-08
  Scenario: A name that differs only in upper and lower case is a duplicate under the same parent
    Given a sub-category "Cactus" under "Indoor"
    And the admin is on the Add Category page
    When the admin tries to save a category under "Indoor" with the name of "Cactus" in upper case
    Then the category form shows "Category name already exists" in red below "Category Name"
    And "Cactus" is still the only sub-category of "Indoor"

  @M3-UI-09
  Scenario: The Parent Category dropdown offers only main categories
    Given a main category "Outdoor"
    And a sub-category "Ferns" under "Indoor"
    And a sub-category "Roses" under "Outdoor"
    When the admin is on the Add Category page
    Then the Parent Category dropdown offers:
      | None (main category) |
      | Indoor               |
      | Outdoor              |
    And the Parent Category dropdown does not offer:
      | Ferns |
      | Roses |

  @M3-UI-10
  Scenario: The Parent Category dropdown leaves out the category being edited
    Given a main category "Outdoor"
    And a sub-category "Ferns" under "Indoor"
    And a sub-category "Roses" under "Outdoor"
    When the admin chooses to edit "Outdoor" in the category list
    Then the Edit Category page of "Outdoor" opens with its name and the parent "None (main category)"
    And the Parent Category dropdown offers:
      | None (main category) |
      | Indoor               |
    And the Parent Category dropdown does not offer:
      | Outdoor |
      | Ferns   |
      | Roses   |

  @M3-UI-11
  Scenario: A renamed category is shown with its new name
    Given a main category "Herbs"
    When the admin renames "Herbs" to "Herb Mix" on the Edit Category page
    Then the category list page shows the success message "Category updated successfully"
    And the category list shows "Herbs" with its new name and without a parent

  @M3-UI-12
  Scenario: A sub-category with plants cannot become a main category
    Given a sub-category "Cactus" under "Indoor"
    And a plant "Barrel Cactus" in "Cactus" with price 12.00 and quantity 8
    When the admin tries to make "Cactus" a main category on the Edit Category page
    Then the category form shows "A category with plants must stay a sub-category" in red below "Parent Category"
    And "Cactus" is in the category list with the parent "Indoor"

  @M3-UI-13
  Scenario: The Edit page of a category that does not exist shows "Category not found"
    Given a main category "Orchid"
    And the category "Orchid" has been deleted
    When the admin opens the Edit Category page of "Orchid"
    Then the page shows "Category not found" instead of the category form
