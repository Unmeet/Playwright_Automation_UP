Feature: : Purchasing a Product on ShopLab Application

    Scenario Outline: Adding product to cart and placing the order on ShopLab
        Given User is logged in to ShopLab application with "<username>" and "<password>"
        When User is adding "<product>" to cart
        Then Verifying the "<product>" is present in the cart
        And User enters the valid details for delivery and place the order
        Then Verifies teh order details 
        

Example: 
    |username     |password    |product|
    |standard_user|Practice@123|Jacket |