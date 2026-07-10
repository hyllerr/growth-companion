import { db } from '../config/database';
import { generateId } from '../utils/id';

export const createRecord = async <T extends { id: string; createdAt: string; updatedAt: string }>(
  collection: string,
  data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>
): Promise<T> => {
  const now = new Date().toISOString();
  const record = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  } as T;
  
  (db.data as any)[collection].push(record);
  await db.write();
  return record;
};

export const findOne = async <T>(
  collection: string,
  filter: Partial<T>
): Promise<T | undefined> => {
  return (db.data as any)[collection].find((item: T) => {
    return Object.keys(filter).every(
      (key) => (item as any)[key] === (filter as any)[key]
    );
  });
};

export const findById = async <T extends { id: string }>(
  collection: string,
  id: string
): Promise<T | undefined> => {
  return (db.data as any)[collection].find((item: T) => item.id === id);
};

export const find = async <T>(
  collection: string,
  filter?: Partial<T>
): Promise<T[]> => {
  let items = (db.data as any)[collection];
  if (filter) {
    items = items.filter((item: T) => {
      return Object.keys(filter).every(
        (key) => (item as any)[key] === (filter as any)[key]
      );
    });
  }
  return items;
};

export const updateById = async <T extends { id: string; updatedAt: string }>(
  collection: string,
  id: string,
  data: Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<T | undefined> => {
  const index = (db.data as any)[collection].findIndex(
    (item: T) => item.id === id
  );
  
  if (index === -1) return undefined;
  
  (db.data as any)[collection][index] = {
    ...(db.data as any)[collection][index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  
  await db.write();
  return (db.data as any)[collection][index];
};

export const deleteById = async <T extends { id: string }>(
  collection: string,
  id: string
): Promise<boolean> => {
  const initialLength = (db.data as any)[collection].length;
  (db.data as any)[collection] = (db.data as any)[collection].filter(
    (item: T) => item.id !== id
  );
  
  if ((db.data as any)[collection].length === initialLength) {
    return false;
  }
  
  await db.write();
  return true;
};

export const deleteMany = async <T>(
  collection: string,
  filter: Partial<T>
): Promise<number> => {
  const initialLength = (db.data as any)[collection].length;
  (db.data as any)[collection] = (db.data as any)[collection].filter(
    (item: T) => {
      return !Object.keys(filter).every(
        (key) => (item as any)[key] === (filter as any)[key]
      );
    }
  );
  
  await db.write();
  return initialLength - (db.data as any)[collection].length;
};

export const count = async <T>(
  collection: string,
  filter?: Partial<T>
): Promise<number> => {
  let items = (db.data as any)[collection];
  if (filter) {
    items = items.filter((item: T) => {
      return Object.keys(filter).every(
        (key) => (item as any)[key] === (filter as any)[key]
      );
    });
  }
  return items.length;
};

export const updateOne = async <T extends { updatedAt: string }>(
  collection: string,
  filter: Partial<T>,
  data: Partial<Omit<T, 'createdAt' | 'updatedAt'>>
): Promise<T | undefined> => {
  const items = (db.data as any)[collection];
  const index = items.findIndex((item: T) => {
    return Object.keys(filter).every(
      (key) => (item as any)[key] === (filter as any)[key]
    );
  });
  
  if (index === -1) return undefined;
  
  items[index] = {
    ...items[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  
  await db.write();
  return items[index];
};
