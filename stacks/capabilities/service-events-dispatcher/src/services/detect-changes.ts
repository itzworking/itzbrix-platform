/* eslint-disable @typescript-eslint/no-explicit-any */
import { ChangePath } from "../models/dynamodb-event-detail";

const isObject = (value: any): boolean => {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
};

const addNestedChanges = (
  obj: any,
  basePath: string,
  changes: ChangePath[],
  isRemoval = false,
): void => {
  for (const [key, value] of Object.entries(obj)) {
    const path = `${basePath}.${key}`;
    changes.push({
      path,
      oldValue: isRemoval ? value : undefined,
      newValue: isRemoval ? undefined : value,
      changeType: isRemoval ? "removed" : "added",
    });

    if (isObject(value)) {
      addNestedChanges(value, path, changes, isRemoval);
    }
  }
};

const compareObjects = (
  oldObj: any,
  newObj: any,
  currentPath: string,
  changes: ChangePath[],
): void => {
  const allKeys = new Set([
    ...Object.keys(oldObj || {}),
    ...Object.keys(newObj || {}),
  ]);

  for (const key of allKeys) {
    const path = currentPath ? `${currentPath}.${key}` : key;
    const oldValue = oldObj?.[key];
    const newValue = newObj?.[key];

    // Handle cases where properties are added or removed
    if (!(key in oldObj)) {
      // Add the whole object addition
      changes.push({
        path,
        oldValue: undefined,
        newValue,
        changeType: "added",
      });

      // If it's an object, optionally add nested changes
      if (isObject(newValue)) {
        addNestedChanges(newValue, path, changes);
      }
      continue;
    }

    if (!(key in newObj)) {
      // Add the whole object removal
      changes.push({
        path,
        oldValue,
        newValue: undefined,
        changeType: "removed",
      });

      // If it's an object, optionally add nested changes
      if (isObject(oldValue)) {
        addNestedChanges(oldValue, path, changes, true);
      }
      continue;
    }

    // Compare values
    if (isObject(oldValue) && isObject(newValue)) {
      // First check if the objects are completely different
      if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        // Add entry for the object-level change
        changes.push({
          path,
          oldValue,
          newValue,
          changeType: "modified",
        });
        // Then recursively compare properties
        compareObjects(oldValue, newValue, path, changes);
      }
    } else if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      changes.push({
        path,
        oldValue,
        newValue,
        changeType: "modified",
      });
    }
  }
};

export const detectChanges = (
  oldImage: any,
  newImage: any,
): ChangePath[] | undefined => {
  if (!oldImage || !newImage) {
    return undefined;
  }

  const changes: ChangePath[] = [];
  compareObjects(oldImage, newImage, "", changes);

  return changes;
};
