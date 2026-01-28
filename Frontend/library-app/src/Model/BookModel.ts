//This will represent a book in our application

export class BookModel {

    id: number;
    title: string;
    author: string;  // ?: makes the property optional and it can be null
    description: string;
    copies: number;
    copiesAvailable: number;
    category: string;
    img: string;

    constructor(id: number, title: string,
         author: string, description: string, copies: number, copiesAvailable: number, category: string, img: string) {

        this.id = id;
        this.title = title;
        this.author = author;
        this.description = description;
        this.copies = copies;
        this.copiesAvailable = copiesAvailable;
        this.category = category;
        this.img = img;
    }
    set setId(id: number) {
        this.id = id;
    }
    set setTitle(title: string) {
        this.title = title;
    }
    set setAuthor(author: string) {
        this.author = author;
    }
    set setDescription(description: string) {
        this.description = description;
    }
    set setCopies(copies: number) {
        this.copies = copies;
    }
    set setCopiesAvailable(copiesAvailable: number) {
        this.copiesAvailable = copiesAvailable;
    }
    set setCategory(category: string) {
        this.category = category;
    }
    set setImg(img: string) {
        this.img = img;
    }
    getId(): number {
        return this.id;
    }
    getTitle(): string {
        return this.title;
    }
    getAuthor(): string {
        return this.author;
    }
    getDescription(): string  {
        return this.description;
    }
    getCopies(): number  {
        return this.copies;
    }
    getCopiesAvailable(): number  {
        return this.copiesAvailable;
    }
    getCategory(): string  {
        return this.category;
    }
    getImg(): string  {
        return this.img;
    }

         
}
