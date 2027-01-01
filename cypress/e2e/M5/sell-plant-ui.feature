@ui
Feature: Sell Plant page
  The admin sells plants that are in stock, and invalid sales are refused with a message below the field (SRS 6.5.2).

  Background:
    Given the admin is logged in to the Admin App
    And a main category "Indoor"
    And a sub-category "Succulents" under "Indoor"
    And these plants in "Succulents", named with a tag unique to this scenario:
      | name        | price | quantity |
      | Rose Bush   | 45.00 | 18       |
      | Cactus Mini | 8.00  | 0        |
      | Jade Plant  | 25.00 | 3        |
      | Aloe Vera   | 12.50 | 9        |

  @M5-UI-09
  Scenario: The Plant dropdown offers only plants in stock, sorted by name
    When the admin goes from the Sales page to the Sell Plant page
    Then the admin is on the Sell Plant page at "/admin/sales/new"
    And the Plant dropdown offers exactly these of this scenario's plants, in order:
      | plant      | stock |
      | Aloe Vera  | 9     |
      | Jade Plant | 3     |
      | Rose Bush  | 18    |

  @M5-UI-10
  Scenario: A completed sale is listed for the admin and reduces the stock
    Given the admin is on the Sell Plant page
    When the admin sells "3" of "Rose Bush"
    Then the Sales page shows the success message "Sale completed successfully"
    When the admin views this scenario's sales on the Sales page
    Then the Sales page lists exactly these sales, in order:
      | plant     | quantity | total price | customer |
      | Rose Bush | 3        | 135.00      | Admin    |
    When the admin goes from the Sales page to the Sell Plant page
    Then the Plant dropdown offers exactly these of this scenario's plants, in order:
      | plant      | stock |
      | Aloe Vera  | 9     |
      | Jade Plant | 3     |
      | Rose Bush  | 15    |

  Scenario Outline: A sale with <problem> is refused
    Given the admin is on the Sell Plant page
    When the admin sells "<quantity>" of "Jade Plant"
    Then the sale is refused with "<message>" in red below "Quantity"
    And no sale of "Jade Plant" is recorded
    And the stock of "Jade Plant" is 3

    @M5-UI-11
    Examples: Quantity just above the stock of 3
      | problem                    | quantity | message                         |
      | a quantity above the stock | 4        | Only 3 items available in stock |

    @M5-UI-12
    Examples: Required quantity
      | problem     | quantity | message              |
      | no quantity |          | Quantity is required |

  @M5-UI-13
  Scenario: A sale without a plant is refused
    Given the admin is on the Sell Plant page
    When the admin tries to sell "1" without choosing a plant
    Then the sale is refused with "Plant is required" in red below "Plant"
    And no sale is sent to the server
