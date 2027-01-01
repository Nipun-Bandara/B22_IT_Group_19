@api
Feature: Category list API
  The admin lists, searches and sorts categories, and gets the main categories for the Parent Category dropdown
  (SRS 4.8, 6.3.1 and 6.3.2).

  Background:
    Given the admin has an API token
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

  @M3-API-01
  Scenario: The list returns the first 10 categories in ascending ID order by default
    When the admin requests the categories with the scenario tag
    Then the response status is 200
    And the response is successful with message "Categories retrieved successfully"
    And the response is page 1 of 2 with page size 10 and 11 categories in total
    And the response lists exactly these categories, in order:
      | Indoor  |
      | Outdoor |
      | Herbs   |
      | Bonsai  |
      | Top_10  |
      | Ferns   |
      | Cactus  |
      | Roses   |
      | Palms   |
      | Juniper |

  @M3-API-02
  Scenario: A search matches a part of the name and ignores upper and lower case
    When the admin requests the categories that have "s" before the scenario tag, in upper case
    Then the response status is 200
    And the response is successful with message "Categories retrieved successfully"
    And the response lists exactly these categories, in order:
      | Herbs  |
      | Ferns  |
      | Cactus |
      | Roses  |
      | Palms  |
      | Lilies |

  @M3-API-03
  Scenario: Sorting by parent in descending order lists the main categories last
    When the admin requests the categories with the scenario tag sorted by parent in descending order
    Then the response status is 200
    And the response lists exactly these categories, in order:
      | Roses   |
      | Palms   |
      | Lilies  |
      | Ferns   |
      | Cactus  |
      | Juniper |
      | Indoor  |
      | Outdoor |
      | Herbs   |
      | Bonsai  |
      | Top_10  |

  @M3-API-04
  Scenario: The main categories for the Edit page leave out the category being edited
    When the admin requests the main categories without "Indoor"
    Then the response status is 200
    And the response is successful with message "Main categories retrieved successfully"
    And the only categories of this scenario in the response are, in order:
      | Bonsai  |
      | Herbs   |
      | Outdoor |
      | Top_10  |
    And every category in the response is a main category
