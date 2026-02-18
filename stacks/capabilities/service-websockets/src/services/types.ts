export enum WebSocketMessageType {
  TEST = "TEST",
}

export type DataObject =
  | string
  | number
  | boolean
  | null
  | DataObject[]
  | { [key: string]: DataObject };

export interface WebSocketMessage {
  type: WebSocketMessageType;
  data: DataObject;
}
