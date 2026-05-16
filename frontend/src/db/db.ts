import Dexie, { Table } from 'dexie';

export interface Note {
  id?: number;
  title: string;
  content: string;
  category: string;
  createdAt: number;
  updatedAt: number;
}

export class LocalDatabase extends Dexie {
  notes!: Table<Note>;

  constructor() {
    super('AppLocalDatabase');
    
    // Define tables and indexes
    this.version(1).stores({
      notes: '++id, title, category, createdAt, updatedAt'
    });
  }
}

export const db = new LocalDatabase();

// Migration utility to move data from localStorage to IndexedDB
export async function migrateFromLocalStorage() {
  const legacyData = localStorage.getItem('legacy_notes');
  if (legacyData) {
    try {
      const parsedNotes = JSON.parse(legacyData);
      if (Array.isArray(parsedNotes)) {
        console.log('Migrating legacy notes from localStorage...');
        const toAdd = parsedNotes.map((note: any) => ({
          title: note.title || '无标题',
          content: note.content || '',
          category: note.category || '默认',
          createdAt: note.createdAt || Date.now(),
          updatedAt: note.updatedAt || Date.now()
        }));
        
        await db.notes.bulkAdd(toAdd);
        console.log(`Successfully migrated ${toAdd.length} notes.`);
        
        // Remove from localStorage after successful migration
        localStorage.removeItem('legacy_notes');
      }
    } catch (error) {
      console.error('Failed to parse legacy notes:', error);
    }
  }
}
