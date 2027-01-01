@ui
Feature: Stock badges on the Plant Catalog page
  Each catalog card shows the stock badge from the Stock Display Rules and only lets in-stock plants be bought (SRS 7.3).

  Background:
    Given a main category "Indoor"
    And a sub-category "Ferns" under "Indoor"

  Scenario Outline: A plant with quantity <quantity> shows the "<label>" badge
    Given a plant "<plant>" in "Ferns" with price <price> and quantity <quantity>
    When a guest finds the card for "<plant>" in the Plant Catalog
    Then the card for "<plant>" shows the "<label>" badge in <colour>
    And the Buy button on the card for "<plant>" is <buy>

    @M6-UI-02 @known-bug @BUG-014
    Examples:
      | plant       | price | quantity | label        | colour | buy      |
      | Boston Fern | 25.50 | 0        | Out of Stock | red    | disabled |

    @M6-UI-03
    Examples:
      | plant          | price | quantity | label       | colour | buy     |
      | Bird Nest Fern | 30.00 | 1        | Only 1 left | orange | enabled |

  @M6-UI-04
  Scenario: A plant with quantity 5 shows "In Stock" without the quantity
    Given a plant "Staghorn Fern" in "Ferns" with price 45.00 and quantity 5
    When a guest finds the card for "Staghorn Fern" in the Plant Catalog
    Then the card for "Staghorn Fern" shows the "In Stock" badge in green
    And the card for "Staghorn Fern" does not show the number 5
    And the Buy button on the card for "Staghorn Fern" is enabled
