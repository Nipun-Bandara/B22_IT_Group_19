@api
Feature: Plant details API
  A guest sees a stock label instead of the stock quantity, except when 1 to 4 are left (SRS 7.3 Stock Display Rules, 7.4).

  Scenario Outline: Stock <quantity> is shown as "<label>"
    Given a main category "Indoor"
    And a sub-category "Ferns" under "Indoor"
    And a plant "<plant>" in "Ferns" with price <price> and quantity <quantity>
    When a guest opens the details of "<plant>"
    Then the response is successful with message "Plant retrieved successfully"
    And the stock status is "<status>" with the label "<label>"
    And the exact quantity shown is "<shown>"
    And the plant <canBuy> be bought

    @M6-API-06
    Examples: Stock 4, the upper boundary of low stock
      | plant           | price | quantity | status    | label       | shown | canBuy |
      | Maidenhair Fern | 18.75 | 4        | LOW_STOCK | Only 4 left | 4     | can    |

    @M6-API-07
    Examples: Stock 5, the lower boundary of in stock
      | plant         | price | quantity | status   | label    | shown  | canBuy |
      | Staghorn Fern | 45.00 | 5        | IN_STOCK | In Stock | hidden | can    |

    @M6-API-08
    Examples: Stock 0, out of stock
      | plant       | price | quantity | status       | label        | shown  | canBuy |
      | Boston Fern | 25.50 | 0        | OUT_OF_STOCK | Out of Stock | hidden | cannot |
