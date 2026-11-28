Feature: : Locked User Validation Message

    @locked
    Scenario Outline: Verifying Locked User Message
        Given User is logged in to ShopLab application with "<username>" and "<password>"
        Then User Should get Validation "<Message>" for "<username>"


        Examples:
            | username    | password     | Message                                          |
            | locked_user | Practice@123 | This account is locked. Use another test account.|
            