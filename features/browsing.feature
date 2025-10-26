Feature: Browse Shop
  As a customer
  I want to browse different categories and products
  So that I can find items I want to purchase

  Background:
    Given I am on the Zooplus homepage
    And I have accepted cookies

  @smoke
  Scenario: Browse dog products category
    When I navigate to "Hunde" category
    Then I should see products in the category
    And I should see category filters

  Scenario: Browse cat products category
    When I navigate to "Katzen" category
    Then I should see products in the category
    And I should see category filters

  Scenario: Filter products by subcategory
    When I navigate to "Hunde" category
    And I select "Hundefutter" subcategory
    Then I should see filtered products

  Scenario: Sort products by price
    When I navigate to "Hunde" category
    And I sort products by price
    Then products should be sorted

  Scenario: Navigate through product pages
    When I navigate to "Hunde" category
    And I click on next page
    Then I should see different products
    And page number should change
