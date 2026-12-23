import { ModelDefinition } from "../../binding/model-definition";
import { Referencable } from "../referencable/referenceable";
import { eClass } from "../../binding/eclass-decorator";
import { reference } from "../../binding/reference-decorator";
import { ModelList } from "../referencable/container/hide/model-list";

export const ModelSiblings: ModelDefinition = {
    name: "ModelSiblings",
    prefix: "sib",
    uri: "sib://",
    classes: {
        Parent: {
            references: {
                note: {
                    target: "Child",
                    max: -1
                }
            }
        },
        Box: {
            references: {
                items: {
                    target: "Child",
                    containment: true,
                    min: 1,
                    max: -1
                }
            }
        },
        Child: {
            references: {}
        },
    }
} as const;

@eClass(ModelSiblings, "Parent")
export class Parent extends Referencable<any> {
    constructor() {
        super();
    }

    @reference(ModelSiblings.classes["Parent"].references["note"])
    declare note: ModelList<Child>;
}

@eClass(ModelSiblings, "Box")
export class Box extends Parent {
    constructor() {
        super();
    }

    @reference(ModelSiblings.classes["Box"].references["items"])
    declare items: ModelList<Child>;
}

@eClass(ModelSiblings, "Child")
export class Child extends Parent {
    constructor() {
        super();
    }
}