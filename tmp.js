"use strict";
// Minimal reproduction for GitHub issue #65535
Object.defineProperty(exports, "__esModule", { value: true });
function testGenericUnion(field) {
    // ❌ - This is broken
    field.a;
}
// And this works 
y2.needLastName().value.set(true);
function testGenericUnion2(field) {
    field.a;
}
// ❌ - This also gets broken
y.needLastName().value.set(true);
