Feature: Search Products
  As a customer
  I want to search for products
  So that I can quickly find what I need

  Background:
    Given I am on the Zooplus homepage
    And I have accepted cookies

  @smoke
  Scenario: Search for dog food
    When I search for "Hundefutter"
    Then search results should be displayed
    And the results should contain products
    And search term should be highlighted

  Scenario: Search for cat toys
    When I search for "Katzenspielzeug"
    Then search results should be displayed
    And the results should contain products

  Scenario: Search with no results
    When I search for "xyznonexistentproduct123"
    Then no results message should be displayed

  Scenario: Search suggestions appear
    When I start typing "Hunde" in search box
    Then search suggestions should appear

  Scenario: Filter search results
    When I search for "Hundefutter"
    And I apply a brand filter
    Then filtered results should be displayed

  Scenario Outline: Search for different products
    When I search for "<product>"
    Then search results should be displayed
    And the results should contain products

    Examples:
      | product          |
      | Hundefutter      |
      | Katzenfutter     |
      | Hundespielzeug   |
      | Aquarium         |
