import { Dexie } from "dexie";

export const db = new Dexie("notesApp");

db.version(1).stores({
  notes: "++id, name, completed, roomId",
  rooms: "++id, name",
});
