export interface Book {
    bookId: number;
    bookName: string;
    author: string;
    isBorrowed: boolean;
    totalCopies: number;
    availbleCopies: number;
}