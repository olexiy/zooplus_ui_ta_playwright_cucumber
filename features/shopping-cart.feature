Feature: Shopping Cart
  As a customer
  I want to add products to my shopping cart
  So that I can purchase items

  Background:
    Given I am on the Zooplus homepage
    And I have accepted cookies

  Scenario: Browse product category
    When I navigate to "Hunde" category
    Then I should see products in the category
    And category title should be displayed

  Scenario: View product details
    When I search for "Hundefutter"
    And I click on the first product
    Then I should see product details page
    And product name should be displayed
    And product price should be displayed
    And add to cart button should be visible

  Scenario: Add product to cart
    When I search for "Hundefutter"
    And I click on the first product
    And I click add to cart button
    Then the product should be added to cart
    And cart icon should show item count

  Scenario: Add multiple products to cart
    When I search for "Hundefutter"
    And I add the first product to cart
    And I search for "Katzenspielzeug"
    And I add the first product to cart
    Then cart should contain 2 items

  Scenario: View shopping cart
    When I search for "Hundefutter"
    And I add the first product to cart
    And I open the shopping cart
    Then I should see cart contents
    And cart should contain the added product
