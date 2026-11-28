Feature: : Purchasing a Product on ShopLab Application

    @reg
    Scenario Outline: Adding product to cart and placing the order on ShopLab
        Given User is logged in to ShopLab application with "<username>" and "<password>"
        When User is adding "<product>" to cart
        Then Verifying the "<product>" is present in the cart
        Then User enters the valid details for delivery and place the order
        Then Verifies the order details


        Examples:
            | username      | password     | product                    |
            | standard_user | Practice@123 | Jacket                     |
            | slow_user     | Practice@123 | Aurora Wireless Headphones |
