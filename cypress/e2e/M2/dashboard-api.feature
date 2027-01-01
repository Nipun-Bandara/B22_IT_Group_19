@api
Feature: Dashboard summary API
  The summary counts match the list endpoints and follow every sale and status change (SRS 6.2).

  @M2-API-07
  Scenario: The summary counts match the list endpoints
    Given the admin has an API token
    And a registered client "Amila"
    And the client "Amila" has been deactivated
    When the admin requests the dashboard summary
    Then the response status is 200
    And the response is successful with message "Dashboard summary retrieved successfully"
    And every count in the summary equals the number of records in its list
    And the total client users are the active and inactive ones together

  Scenario Outline: A Client purchase raises <count> by <change>
    Given the admin has an API token
    And these plants for sale:
      | name             | price | quantity |
      | Snake Plant Mini | 90.50 | 5        |
    And a registered client "Malsha"
    And the client "Malsha" has an API token
    And the admin has noted the dashboard summary
    When the client buys 1 of "Snake Plant Mini"
    Then the response status is 201
    And the response is successful with message "Purchase completed successfully."
    And the dashboard summary has changed by:
      | count   | change   |
      | <count> | <change> |

    @M2-API-08
    Examples:
      | count         | change |
      | sales.total   | 1      |
      | sales.revenue | 90.50  |

    @M2-API-08 @known-bug @BUG-013
    Examples:
      | count           | change |
      | plants.lowStock | 1      |

  @M2-API-09
  Scenario: Deactivating a client moves one user from active to inactive
    Given the admin has an API token
    And a registered client "Chamod"
    And the admin has noted the dashboard summary
    When the admin sends a deactivate request for "Chamod"
    Then the response status is 200
    And the response is successful with message "User deactivated successfully."
    And the dashboard summary has changed by:
      | count          | change |
      | users.active   | -1     |
      | users.inactive | 1      |
      | users.total    | 0      |

  @M2-API-10
  Scenario: A client token cannot read the dashboard summary
    Given the default client has an API token
    When the dashboard summary is requested with the client token
    Then the response status is 403
    And the response is an error with message "You do not have permission to access this resource"
    And the response has no data
