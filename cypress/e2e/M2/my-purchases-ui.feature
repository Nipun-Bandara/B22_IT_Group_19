@ui
Feature: My Purchases page
  Clients see their own purchases at the price they paid, and Guests must log in first (SRS 7.6).

  @M2-UI-11 @known-bug @BUG-003
  Scenario: My Purchases lists only the client's own purchases, newest first
    Given these plants for sale:
      | name        | price  | quantity |
      | Snake Plant | 450.00 | 10       |
      | Jade Plant  | 250.00 | 10       |
      | Aloe Vera   | 12.50  | 10       |
    And a registered client "Sanduni"
    And a registered client "Nimal"
    And these purchases are made, one after another:
      | client  | quantity | plant       |
      | Sanduni | 2        | Snake Plant |
      | Sanduni | 3        | Jade Plant  |
      | Nimal   | 1        | Aloe Vera   |
    And the client "Sanduni" is logged in to the Client App
    When the client chooses My Purchases in the header
    Then My Purchases has the columns "Plant, Quantity, Unit Price, Total Price, Purchase Date"
    And My Purchases shows exactly these purchases, in order:
      | plant       | quantity | unit price | total  |
      | Jade Plant  | 3        | 250.00     | 750.00 |
      | Snake Plant | 2        | 450.00     | 900.00 |
    And every purchase shows its date but no action to change it

  @M2-UI-12 @known-bug @BUG-003
  Scenario: A client with no purchases sees the empty message
    Given these plants for sale:
      | name      | price | quantity |
      | Aloe Vera | 12.50 | 10       |
    And a registered client "Nimal"
    And a registered client "Tharaka"
    And these purchases are made, one after another:
      | client | quantity | plant     |
      | Nimal  | 1        | Aloe Vera |
    And the client "Tharaka" is logged in to the Client App
    When the client chooses My Purchases in the header
    Then My Purchases is empty with the message "You have not made any purchases yet."

  @M2-UI-13
  Scenario: The unit price stays at the price paid after the Admin changes it
    Given these plants for sale:
      | name         | price   | quantity |
      | Croton Petra | 1200.00 | 10       |
    And a registered client "Kumari"
    And these purchases are made, one after another:
      | client | quantity | plant        |
      | Kumari | 2        | Croton Petra |
    And the client "Kumari" is logged in to the Client App
    When the client chooses My Purchases in the header
    Then My Purchases lists "Croton Petra" with quantity "2", unit price "1,200.00" and total "2,400.00"
    When the admin changes the price of "Croton Petra" to 1500.00
    And the client refreshes My Purchases
    Then My Purchases lists "Croton Petra" with quantity "2", unit price "1,200.00" and total "2,400.00"

  @M2-UI-14
  Scenario: A purchase deleted by the Admin disappears from My Purchases
    Given these plants for sale:
      | name        | price  | quantity |
      | Snake Plant | 450.00 | 10       |
      | Jade Plant  | 250.00 | 10       |
    And a registered client "Sanduni"
    And these purchases are made, one after another:
      | client  | quantity | plant       |
      | Sanduni | 2        | Snake Plant |
      | Sanduni | 3        | Jade Plant  |
    And the client "Sanduni" is logged in to the Client App
    When the client chooses My Purchases in the header
    Then My Purchases includes "Jade Plant"
    When the admin deletes the purchase of "Jade Plant"
    And the client refreshes My Purchases
    Then My Purchases includes "Snake Plant" but no longer "Jade Plant"

  @M2-UI-15
  Scenario: A guest who opens My Purchases is sent to log in first
    When a guest opens the address of My Purchases
    Then the guest is sent to the Client login page to return to My Purchases
    And the My Purchases page is not shown
