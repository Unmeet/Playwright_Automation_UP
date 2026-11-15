const base = require('@playwright/test');

exports.customtest = base.test.extend({
    testDataforPurchaseOrder :{

        username : "locked_user",
        password : "Practice@123",
        requiredProducts : "Lumen 4K Webcam",
        

    }
});