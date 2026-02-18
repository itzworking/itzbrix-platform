export type EmailDataObject =
  | string
  | number
  | boolean
  | null
  | EmailDataObject[]
  | { [key: string]: EmailDataObject };
