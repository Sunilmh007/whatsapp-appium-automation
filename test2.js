const { remote } = require('webdriverio');

const wdOpts = {
    hostname: 'localhost',
    port: 4723,
    logLevel: 'info',
    capabilities: {
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': 'Android',
        'appium:appPackage': 'com.whatsapp',
        'appium:appActivity': 'com.whatsapp.HomeActivity',
        'appium:noReset': true,
        'appium:newCommandTimeout': 3600,
        'appium:autoGrantPermissions': true
    }
};

let driver;

async function sendWhatsAppMsg(contactName, msgText) {
    console.log(`\n========================================`);
    console.log(`Step: ${contactName} ko message bhejne wala hun...`);
    console.log(`========================================`);
    
    try {
        console.log("WhatsApp load ho raha... 3 sec wait");
        await driver.pause(3000);
        
        // Chats tab pe aao
        try {
            const chatsTab = await driver.$('android=new UiSelector().text("Chats")');
            await chatsTab.click();
            console.log("Chats tab pe aa gaya ✅");
            await driver.pause(1000);
        } catch (e) {
            console.log("Pehle se Chats pe hai");
        }
        
        // Search button
        console.log("Search button dhoond raha...");
        let searchBtn;
        const searchLocators = [
            'id=com.whatsapp:id/menuitem_search',
            'android=new UiSelector().descriptionContains("Search")',
            'android=new UiSelector().descriptionContains("Khoj")', 
            '//android.widget.ImageView[@content-desc="Search"]'
        ];
        
        for (let loc of searchLocators) {
            try {
                searchBtn = await driver.$(loc);
                await searchBtn.waitForDisplayed({ timeout: 3000 });
                await searchBtn.click();
                console.log(`Search button mil gaya ✅`);
                break;
            } catch (e) {
                console.log(`Locator fail: ${loc}`);
            }
        }
        
        if (!searchBtn) throw new Error("Search button kahi nahi mila bhai");
        await driver.pause(2000);
        
        // Search box mein naam
        console.log(`Naam type kar raha: ${contactName}`);
        const searchBox = await driver.$('id=com.whatsapp:id/search_input');
        await searchBox.waitForDisplayed({ timeout: 5000 });
        await searchBox.setValue(contactName);
        await driver.pause(4000);
        console.log("Naam type ho gaya ✅");
        
        // Contact pe click
        console.log("Contact dhoond raha...");
        let contactElement;
        try {
            contactElement = await driver.$(`android=new UiSelector().text("${contactName}")`);
            await contactElement.waitForDisplayed({ timeout: 5000 });
            console.log("Contact exact text se mil gaya ✅");
        } catch (e1) {
            try {
                contactElement = await driver.$(`android=new UiSelector().textContains("${contactName}")`);
                await contactElement.waitForDisplayed({ timeout: 5000 });
                console.log("Contact partial text se mil gaya ✅");
            } catch (e2) {
                contactElement = await driver.$('android=new UiSelector().className("android.widget.TextView").instance(1)');
                console.log("Pehla search result utha liya ✅");
            }
        }
        await contactElement.click();
        await driver.pause(2000);
        console.log("Chat khul gaya ✅");
        
        // Message type
        console.log("Message type kar raha...");
        const msgBox = await driver.$('id=com.whatsapp:id/entry');
        await msgBox.waitForDisplayed({ timeout: 5000 });
        await msgBox.setValue(msgText);
        await driver.pause(1000);
        
        // Send button
        console.log("Send button daba raha...");
        const sendBtn = await driver.$('id=com.whatsapp:id/send');
        await sendBtn.click();
        await driver.pause(1500);
        console.log(`Message bhej diya bhai! ✅ - ${contactName} ko`);
        
        // ✅ FIX: Sirf 1 back - search band karne ke liye
        await driver.back();
        await driver.pause(2000);
        console.log("Search band kiya ✅");
        
    } catch (error) {
        console.log(`❌ Error aaya ${contactName} ke liye:`, error.message);
        try {
            await driver.saveScreenshot(`./error_${contactName.replace(' ', '_')}.png`);
            console.log(`Screenshot save kiya: error_${contactName.replace(' ', '_')}.png`);
        } catch (e) {}
        throw error;
    }
}

async function main() {
    try {
        console.log("🚀 Appium se connect kar raha...");
        driver = await remote(wdOpts);
        console.log("✅ Connect ho gaya! Session start");
        
        await driver.setTimeout({ 'implicit': 10000 });
        
        // ✅ FIX 1: Sunil se pehle WhatsApp khol
        console.log("WhatsApp ko foreground mein laa raha...");
        await driver.activateApp('com.whatsapp');
        await driver.pause(3000);
        
        await sendWhatsAppMsg('Sunil', 'Bhai automation se message bhej raha hun 😎');
        
        // ✅ FIX 2: Anil se pehle WhatsApp phir se khol
        console.log("\nWhatsApp ko phir se khol raha Anil ke liye...");
        await driver.activateApp('com.whatsapp');
        await driver.pause(3000);
        
        await sendWhatsAppMsg('Anil Chauhan', 'Bhai Anil, test successful 💪🔥');
        
        console.log("\n========================================");
        console.log("🎉 DONE! Dono ko message chala gaya!");
        console.log("========================================");
        
    } catch (err) {
        console.error("\n❌ BHAI ERROR AA GAYA:", err.message);
    } finally {
        if (driver) {
            await driver.deleteSession();
            console.log("Session band kar diya");
        }
    }
}

main();