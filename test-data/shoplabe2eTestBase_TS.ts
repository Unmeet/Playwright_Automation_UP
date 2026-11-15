//const base = require('@playwright/test');
import {test as baseTest} from '@playwright/test';

interface testDataforPurchaseOrder {
    username: string;
    password: string;
    requiredProducts: string;
}

export const customtest = baseTest.extend<{testDataforPurchaseOrder : testDataforPurchaseOrder}>({
    testDataforPurchaseOrder :
    {

        username : "locked_user",
        password : "Practice@123",
        requiredProducts : "Lumen 4K Webcam"
    }
});