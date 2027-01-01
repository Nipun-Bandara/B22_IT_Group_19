@api
Feature: Category requests sent at the same moment
  The category rules also hold when two or more requests arrive at the same moment (SRS 6.3.1 and 6.3.2).

  Background:
    Given the admin has an API token

  @M3-API-13 @known-bug @BUG-006
  Scenario: The same new category sent 10 times at the same moment is saved once
    When the admin sends the same new main category 10 times at the same moment
    Then the results of the requests are:
      | result                                 | count |
      | 201 Category created successfully      | 1     |
      | 409 name: Category name already exists | 9     |
    And only 1 category with that name is saved

  @M3-API-14 @known-bug @BUG-007
  Scenario: Moving a main category and adding a sub-category to it at the same moment keeps two levels
    Given a main category "Indoor"
    And 5 main categories without sub-categories
    When each of them is moved under "Indoor" and given a sub-category at the same moment
    Then every pair of requests ends in one of these ways:
      | move                                                                                | add sub-category                                      |
      | 200 Category updated successfully                                                   | 400 parentId: Parent category must be a main category |
      | 400 parentId: A category with sub-categories cannot be moved under another category | 201 Category created successfully                     |
    And none of them is a sub-category that has its own sub-category

  @M3-API-15
  Scenario: Deleting a main category and adding a sub-category to it at the same moment gives a clear result
    Given 10 main categories without sub-categories
    When each of them is deleted and given a sub-category at the same moment
    Then every pair of requests ends in one of these ways:
      | delete                                                        | add sub-category                        |
      | 409 Category cannot be deleted because it has 1 sub-category. | 201 Category created successfully       |
      | 200 Category deleted successfully                             | 400 parentId: Parent category not found |
