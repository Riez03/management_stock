// Pre-request Script untuk Collection
// Set di Collection level untuk semua requests

// Auto-generate test data
pm.globals.set("randomProductName", pm.variables.replaceIn("{{$randomProductName}}"));
pm.globals.set("randomPrice", Math.floor(Math.random() * 1000) + 10);
pm.globals.set("randomStock", Math.floor(Math.random() * 100) + 1);

// Log request details
console.log(`Making ${pm.request.method} request to: ${pm.request.url}`);

// Test Script untuk Collection level
pm.test("Response should be JSON", function () {
    pm.response.to.be.json;
});

pm.test("Response should not be empty", function () {
    pm.expect(pm.response.text()).to.not.be.empty;
});

pm.test("No server errors", function () {
    pm.response.to.not.have.status(500);
    pm.response.to.not.have.status(502);
    pm.response.to.not.have.status(503);
});

// Security tests
pm.test("Response should have security headers", function () {
    pm.expect(pm.response.headers.get("X-Content-Type-Options")).to.exist;
});

// Performance test
pm.test("Response time should be reasonable", function () {
    pm.expect(pm.response.responseTime).to.be.below(5000);
});