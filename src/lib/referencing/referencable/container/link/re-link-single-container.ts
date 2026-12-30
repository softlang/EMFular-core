import {Referencable} from "../../referenceable";
import {Ref} from "../../../ref/ref";
import {SerializationContext} from "../../../../serialization/serialization-context";
import {ReLinkContainer} from "./re-link-container";
import {ReSingleContainer} from "../re-single-container";
import {ReferenceMeta} from "../../../../binding/model-definition";
import { DeletionMode } from "../../deletion-mode";
import {REFERENCE_INTERNAL_API} from "../../referencable-symbols";

export class ReLinkSingleContainer<
    T extends Referencable<any>,
    P extends Referencable<any>
> extends ReSingleContainer<T,P>
implements ReLinkContainer<T, P> {

    constructor(parent: P, referenceName: string, refMeta: ReferenceMeta) {
        super(parent, referenceName, refMeta);
        this._parent[REFERENCE_INTERNAL_API].otherLinks().push(this)
    }

    protected set(instance: T): void {
        if(this.inverseName !== undefined) {
            this._instance?.[REFERENCE_INTERNAL_API].removeFromReference(this.inverseName, this._parent, DeletionMode.RELAXED)
            this._instance = instance;
            instance[REFERENCE_INTERNAL_API].addToReference(this.inverseName, this._parent)
        } else {
            this._instance?.[REFERENCE_INTERNAL_API].unregisterIncomingLink(this);
            this._instance = instance;
            instance[REFERENCE_INTERNAL_API].registerIncomingLink(this);
        }
    }

    addWithoutTypeCheck(item: T): boolean {
        if (this._instance == item) {
            return false;
        } else {
            this.set(item);
            return true;
        }
    }

    remove(item: T, mode: DeletionMode = DeletionMode.RELAXED): boolean {
        if(this._instance == item) {
            this._instance = undefined;
            if (this.inverseName != undefined) {
                item[REFERENCE_INTERNAL_API].removeFromReference(this.inverseName, this._parent, mode)
            }else {
                item[REFERENCE_INTERNAL_API].unregisterIncomingLink(this)
            }
            return true;
        } else {
            return false;
        }
    }

    override delete(mode: DeletionMode = DeletionMode.RELAXED) {
        this._instance?.$destruct(mode)
    }

    removeFromInverse(item: T, mode: DeletionMode = DeletionMode.RELAXED): boolean {
        if(this.inverseName !== undefined) {
            this._instance?.[REFERENCE_INTERNAL_API].removeFromReference(this.inverseName, item, mode)
            return true; // todo refine?
        }
        return false;
    }

    override toJson(ctx: SerializationContext): Ref|undefined {
        if (this._instance)
            return ctx.get(this._instance)
        else return undefined
    }
}
