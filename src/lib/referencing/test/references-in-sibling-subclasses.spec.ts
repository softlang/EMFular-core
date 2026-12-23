import { describe, expect, it } from 'vitest';
import { Box, Child, Parent } from "./references-in-sibling-subclasses";
 
const containments = (r: Parent) => r.$treeChildren.map(c => c.referenceName).sort();
const links = (r: Parent) => r.$otherLinks.map(c => c.referenceName).sort();
 
describe("References declared in a subclass", () => {
 
    it("are created only on that subclass", () => {
        expect(containments(new Box())).toEqual(["items"]);
        expect(links(new Box())).toEqual(["note"]);
    });
 
    it("do not leak into the parent class", () => {
        expect(containments(new Parent())).toEqual([]);
        expect(links(new Parent())).toEqual(["note"]);
    });
 
    it("do not leak into a sibling subclass", () => {
        expect(containments(new Child())).toEqual([]);
        expect(links(new Child())).toEqual(["note"]);
    });
 
    it("do not cause constraint violations on a sibling subclass", () => {
        expect(new Child().collectConstraintViolations().size).toBe(0);
    });
 
    it("still report their own violations on the subclass", () => {
        const violations = new Box().collectConstraintViolations();
        expect(violations.size).toBe(1);
        expect([...violations.values()][0].has("items")).toBe(true);
    });
});
 