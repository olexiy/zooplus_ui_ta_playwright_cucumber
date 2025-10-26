Feature: Zooplus Homepage
  As a user
  I want to access the Zooplus homepage
  So that I can browse and search for pet products

  Background:
    Given I am on the Zooplus homepage

  @smoke
  Scenario: Homepage loads successfully
    Then the page title should contain "zooplus"
    And the search box should be visible

  @smoke
  Scenario: Search for dog food
    When I search for "dog food"
    Then search results should be displayed
    And the results should contain products

  @smoke
  Scenario: Navigate to categories
    When I click on the main navigation menu
    Then category options should be displayed
