import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    Timestamp,
    Unsubscribe,
    updateDoc
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";

export type ItemStatus = "lost" | "found";
export interface ItemInput {
    title: string;
    location: string;
    constact: string;
    status: ItemStatus;
}
export interface LostFoundItem extends ItemInput {
    id: string;
    createdAt?: Timestamp | null;
}
const COLLECTION_NAME = "lost_items";
const itemsCollectionRef = collection(db, COLLECTION_NAME);

export const addItem = async({
title,
location,
constact,
status,}: ItemInput): Promise<string> => {
    const docRef = await addDoc(itemsCollectionRef, {
        title : title.trim(),
        location: location.trim(),
        constact: constact.trim(),
        status:status || "lost",
        createdAt: serverTimestamp(),
    });
    return docRef.id;
};

export const subscribeToItems = (
    onData:(items: LostFoundItem[]) => void,
    onError?: (error: Error) => void,
): Unsubscribe => {
    const q = query(itemsCollectionRef,orderBy("createdAt", "desc"));
    return onSnapshot(
        q,
        (snapshot) => {
            const itemsList: LostFoundItem[] = snapshot.docs.map((itemDoc) => ({
                id: itemDoc.id,
                ...(itemDoc.data() as Omit<LostFoundItem, "id">),
            }));
            onData(itemsList);
        },
        (error) => {
            if (onError) onError(error);
        },
    );
};
export const toggleItemStatus = async (
    id: string,
     currentStatus: ItemStatus):
      Promise<void> => {
        const itemDocRef = doc(db, COLLECTION_NAME, id);
        const newStatus: ItemStatus = currentStatus === "lost" ? "found" : "lost";
        await updateDoc(itemDocRef, { status: newStatus });
    };

export const deleteItem = async (id: string): Promise<void> => {
    const itemDocRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(itemDocRef);
}