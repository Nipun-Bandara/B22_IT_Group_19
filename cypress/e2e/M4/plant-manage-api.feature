@api
Feature: List, read, update and delete plants API
  The admin manages existing plants through the Admin API (SRS 4.5, 4.6, 4.8, 6.4).

  Background:
    Given the admin has an API token
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"
    And a sub-category "Ferns" under "Indoor"
    And a plant "Snake Plant" in "Succulents" with price 25.00 and quantity 10

  @M4-API-14
  Scenario: Filtering by a main category returns the plants of all its sub-categories only
    Given a main category "Outdoor"
    And a sub-category "Trees" under "Outdoor"
    And a plant "Boston Fern" in "Ferns" with price 18.00 and quantity 10
    And a plant "Olive Tree" in "Trees" with price 40.00 and quantity 10
    When the admin requests the plants of the category "Indoor"
    Then the response status is 200
    And the response is successful with message "Plants retrieved successfully"
    And the response lists only these plants:
      | Boston Fern |
      | Snake Plant |

  @M4-API-15
  Scenario: A page size of 101 is refused
    When the admin requests page 1 of the plants with 101 plants per page
    Then the response status is 400
    And the response is an error with message "Size must be between 1 and 100"

  @M4-API-16
  Scenario: A plant that does not exist is not found
    Given the plant "Snake Plant" has been deleted
    When the admin requests the plant record of "Snake Plant"
    Then the response status is 404
    And the response is an error with message "Plant not found"

  @M4-API-17
  Scenario: A new price is saved
    When the admin updates the price of "Snake Plant" to 30.00
    Then the response status is 200
    And the response is successful with message "Plant updated successfully"
    And the response holds the plant "Snake Plant" with price 30.00 and quantity 10
    And the plant is saved with the values in the response

  @M4-API-18
  Scenario: A plant with sales records cannot be deleted
    Given the admin has already sold 1 of "Snake Plant"
    When the admin sends a delete request for the plant "Snake Plant"
    Then the response status is 409
    And the response is an error with message "Plant cannot be deleted because it has sales records."
    And the plant "Snake Plant" still exists

  @M4-API-19
  Scenario: A plant without sales is deleted
    When the admin sends a delete request for the plant "Snake Plant"
    Then the response status is 200
    And the response is successful with message "Plant deleted successfully"
    And the response has no data
    And the plant "Snake Plant" no longer exists

  @M4-API-20
  Scenario: A page number far after the last page returns an empty list
    When the admin requests page 1073741825 of the plants with 2 plants per page
    Then the response status is 200
    And the response is successful with message "Plants retrieved successfully"
    And the response lists no plants
