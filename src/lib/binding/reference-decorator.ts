import {Referencable} from "../referencing/referencable/referenceable";
import {ReferenceMeta} from "./model-definition";
import {createContainer} from "./reference-creator";
import {ReSingleInterface} from "../referencing/referencable/container/re-single-interface";
import {KindFromMeta, RefineReference} from "./reference-typing";
import {ReListInterface} from "../referencing/referencable/container/re-list-interface";
import {REFERENCE_INITIALIZERS} from "../referencing/referencable/referencable-symbols";

export function reference<T extends Referencable<any>, M extends ReferenceMeta>(
    meta: M
): PropertyDecorator {

    return function (prototype: any, propertyKey: string | symbol) {

        const symbol = Symbol(String(propertyKey));
        meta.containerKey = symbol;

        // infer kind + multiplicity from meta
        type Kind = KindFromMeta<M>;
        type IsList = M["max"] extends 1 ? false : true;

        // user-declared type (TS substitutes this automatically)
        type UserType = any;

        // final refined type
        type FinalType = RefineReference<
            UserType,
            T,
            Kind,
            IsList
        >;

        if ( meta.max !== 1) {
            Object.defineProperty(prototype, propertyKey, {
                get(this: any): FinalType {
                    const c = this[symbol] as ReListInterface<T, any>;
                    return c.proxy as FinalType;
                },
                set(_: T | null) {
                    throw new Error(
                        `Cannot assign directly to multi-valued reference '${String(propertyKey)}'. Use list operations instead.`
                    );
                },
                enumerable: true,
                configurable: true
            });
        } else {
            Object.defineProperty(prototype, propertyKey, {
                get(this: any): FinalType {
                    const c = this[symbol] as ReSingleInterface<T, any>;
                    return c?.get() as FinalType;
                },
                set(this: any, value: T | null) {
                    const c = this[symbol] as ReSingleInterface<T, any>;
                    if (!c) throw new Error("Container not initialized");
                    if (value == null) {
                        const val = c.get();
                        if (val) c.remove(val);
                    } else {
                        c.add(value);
                    }
                },
                enumerable: true,
                configurable: true
            });

        }

        // Each class needs its own list: a plain lookup would also find the list
        // inherited from the superclass and push this reference into it.
        // Start from a copy of the inherited list so the superclass's references are kept.
        if (!Object.prototype.hasOwnProperty.call(prototype, REFERENCE_INITIALIZERS)) {
            prototype[REFERENCE_INITIALIZERS] = [...(prototype[REFERENCE_INITIALIZERS] ?? [])];
        }
        (prototype[REFERENCE_INITIALIZERS] as Array<(this: any) => void>)
            .push(function (this: any) {
                this[symbol] = createContainer<T, any>(
                    this, meta, String(propertyKey)
                );
            });
    };
}
