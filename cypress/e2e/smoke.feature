@smoke
Feature: Test environment is ready
  The application under test must be running before any other feature is run.

  @api
  Scenario: Health check reports the application and the database as up
    When the health check is requested
    Then the response status is 200
    And the response is successful with message "Application is running"
    And the application and the database are reported as "UP"

  @ui
  Scenario: Admin login page shows the application name and the title
    When a visitor opens the Admin login page
    Then the page shows the application name "QA Training App" and the title "Admin Login"
