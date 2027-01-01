@api
Feature: Create, update and delete categories API
  Invalid names and parents are refused, categories keep two levels, and categories in use cannot be deleted
  (SRS 4.7, 6.3.1 and 6.3.2).

  Background:
    Given the admin has an API token
    And a main category "Indoor"

  @M3-API-05
  Scenario: A 10-character name is accepted and the spaces around it are removed
    When the admin creates a main category with a 10-character name that has spaces around it
    Then the response status is 201
    And the response is successful with message "Category created successfully"
    And the new main category is saved without the spaces

  @M3-API-06
  Scenario: An 11-character name is refused
    When the admin sends a new category named "Waterlilies" under "Indoor"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field | message                                           |
      | name  | Category name must be between 3 and 10 characters |
    And no category named "Waterlilies" is saved

  @M3-API-07
  Scenario: A name that differs only in case and outer spaces is a duplicate under the same parent
    Given a sub-category "Ferns" under "Indoor"
    When the admin sends a new category under "Indoor" with the name of "Ferns" in lower case with spaces around it
    Then the response status is 409
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field | message                      |
      | name  | Category name already exists |
    And "Ferns" is still the only sub-category of "Indoor"

  @M3-API-08
  Scenario: A sub-category cannot be the parent of a category
    Given a sub-category "Ferns" under "Indoor"
    When the admin sends a new category named "Mosses" under "Ferns"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                                 |
      | parentId | Parent category must be a main category |
    And no category named "Mosses" is saved

  @M3-API-09
  Scenario: A name that is too short and an unknown parent are both reported
    Given the category "Indoor" has been deleted
    When the admin sends a new category named "Ab" under "Indoor"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                                           |
      | name     | Category name must be between 3 and 10 characters |
      | parentId | Parent category not found                         |

  @M3-API-10
  Scenario: A main category with sub-categories cannot be moved under another category
    Given a main category "Bonsai"
    And a sub-category "Juniper" under "Bonsai"
    When the admin moves "Bonsai" under "Indoor"
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                                                               |
      | parentId | A category with sub-categories cannot be moved under another category |
    And the category "Bonsai" still has its name and parent

  @M3-API-11
  Scenario: A sub-category with plants cannot become a main category
    Given a sub-category "Ferns" under "Indoor"
    And these plants in "Ferns":
      | name           | price | quantity |
      | Boston Fern    | 25.50 | 10       |
      | Bird Nest Fern | 30.00 | 6        |
    When the admin changes "Ferns" into a main category
    Then the response status is 400
    And the response is an error with message "Validation failed"
    And the field errors are:
      | field    | message                                         |
      | parentId | A category with plants must stay a sub-category |
    And the category "Ferns" still has its name and parent

  @M3-API-12
  Scenario Outline: A category with <contents> cannot be deleted
    Given a sub-category "Ferns" under "Indoor"
    And these plants in "Ferns":
      | name           | price | quantity |
      | Boston Fern    | 25.50 | 10       |
      | Bird Nest Fern | 30.00 | 6        |
    When the admin sends a delete request for the category "<category>"
    Then the response status is 409
    And the response is an error with message "Category cannot be deleted because it has <contents>."
    And the category "<category>" still exists

    Examples: Singular and plural
      | category | contents       |
      | Indoor   | 1 sub-category |
      | Ferns    | 2 plants       |
