@ui
Feature: Add and Edit Plant pages
  The admin adds and edits plants, and invalid values are refused with a message below the field (SRS 6.4.2).

  Background:
    Given the admin is logged in to the Admin App
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"
    And a sub-category "Ferns" under "Indoor"

  @M4-UI-08
  Scenario: A plant with all fields filled is saved and shown in the plant list
    Given the admin goes from the plant list to the Add Plant page
    When the admin saves a new plant "Aloe Vera" in "Succulents" with price "12.5" and quantity "20"
    Then the plant list page shows the success message "Plant created successfully"
    And the new plant is in the plant list with price "12.50" and quantity "20"

  Scenario Outline: A plant with <problem> is refused
    Given the admin is on the Add Plant page
    When the admin tries to save a plant named "<name>" in "Succulents" with price "<price>" and quantity "5"
    Then the message "<message>" is shown below "<field>"
    And no plant is saved in "Succulents"

    @M4-UI-09
    Examples: Required name
      | problem | name | price | field      | message                |
      | no name |      | 10    | Plant Name | Plant name is required |

    @M4-UI-10
    Examples: Name length, just below the minimum of 3
      | problem            | name | price | field      | message                                        |
      | a 2-character name | Ab   | 10    | Plant Name | Plant name must be between 3 and 25 characters |

    @M4-UI-12
    Examples: Name length, just above the maximum of 25
      | problem             | name                       | price | field      | message                                        |
      | a 26-character name | ABCDEFGHIJKLMNOPQRSTUVWXYZ | 10    | Plant Name | Plant name must be between 3 and 25 characters |

    @M4-UI-14
    Examples: Negative price
      | problem          | name       | price | field | message                      |
      | a negative price | Jade Plant | -5    | Price | Price must be greater than 0 |

  @M4-UI-11
  Scenario: A plant with a 3-character name is saved
    Given the admin is on the Add Plant page
    When the admin saves a new plant with a 3-character name in "Ferns" with price "10" and quantity "5"
    Then the plant list page shows the success message "Plant created successfully"
    And the new plant is in the plant list with price "10.00" and quantity "5"

  @M4-UI-13
  Scenario: A plant name that differs only in upper and lower case is a duplicate
    Given a plant "Snake Plant" in "Succulents" with price 25.00 and quantity 10
    And the admin is on the Add Plant page
    When the admin tries to save a plant in "Ferns" with the name of "Snake Plant" in lower case
    Then the message "Plant name already exists" is shown below "Plant Name"
    And no plant is saved in "Ferns"

  @M4-UI-15
  Scenario: The Category dropdown offers only sub-categories
    Given a main category "Outdoor"
    And a sub-category "Trees" under "Outdoor"
    When the admin is on the Add Plant page
    Then the Category dropdown lists these sub-categories under their main category:
      | main category | sub-categories    |
      | Indoor        | Ferns, Succulents |
      | Outdoor       | Trees             |
    And "Indoor" and "Outdoor" are not options in the Category dropdown

  @M4-UI-16
  Scenario: Changing the quantity from 5 to 4 adds the "Low" badge
    Given a plant "Peace Lily" in "Ferns" with price 20.00 and quantity 5
    When the admin changes the quantity of "Peace Lily" to 4 on the Edit Plant page
    Then the plant list page shows the success message "Plant updated successfully"
    When the admin finds "Peace Lily" in the plant list
    Then the plant list shows "Peace Lily" with quantity 4 and a "Low" badge

  @M4-UI-17
  Scenario: The Edit page of a plant that does not exist shows "Plant not found"
    Given a plant "Pothos" in "Ferns" with price 9.00 and quantity 10
    And the plant "Pothos" has been deleted
    When the admin opens the Edit Plant page of "Pothos"
    Then the page shows "Plant not found" instead of the plant form
