export interface User {
  id: number;
  fName: string;
  lName: string;
  postCd: string;
  date?: string;
  accountNo?: number[];
}

export interface Users {
  [key: string]: User;
}
