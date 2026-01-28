import { useState, useEffect } from 'react';
import { BookModel } from '../Model/BookModel';
import { SpinnerLoading } from '../Utils/SpinnerLoading';
import { SearchBook } from './SearchBook';
import { Pagination } from '../Utils/Pagination';


export const SearchBooksPage = () => {

    const [books, setBooks] = useState<BookModel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [httpError, setHttpError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [booksPerPage] = useState(5);
    const [totalBooksAmount, setTotalBooksAmount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [search, setSearch] = useState("");
    const [searchUrl, setSearchUrl] = useState("");
    const [categorySelection, setCategorySelection] = useState("Book Category");

    useEffect(() => {
        const fetchBooks = async () => {
            const baseUrl: string = `${process.env.REACT_APP_API_URL}/books`;
            //Template literal used to insert variables inside string
            let url: string = "";
            console.log("search=", search);
            console.log("searchUrl=", searchUrl);
            console.log("url before condition=", url);
            //Search condition
            if (searchUrl !== "") {
                let searchWithPageNumber = searchUrl.replace("<pageNumber>", (currentPage - 1).toString());
                url = `${baseUrl + searchWithPageNumber}`;
            }
            else {
                url = `${baseUrl}?page=${currentPage - 1}&size=${booksPerPage}`
            }
            //Getting the response from spring boot backend
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error('Something went wrong!');
            }
            const responseJson = await response.json();
            const responseData = responseJson._embedded.books;
            setTotalBooksAmount(responseJson.page.totalElements);
            setTotalPages(responseJson.page.totalPages);
            const loadedBooks: BookModel[] = [];
            for (const key in responseData) {
                console.log("Book id = ", responseData[key].id);
                loadedBooks.push(new BookModel(
                    responseData[key].id,
                    responseData[key].title,
                    responseData[key].author,
                    responseData[key].description,
                    responseData[key].copies,
                    responseData[key].copiesAvailable,
                    responseData[key].category,
                    responseData[key].img
                ));

            }
            setBooks(loadedBooks);
            setIsLoading(false);

        };
        fetchBooks().catch((error: any) => {
            setIsLoading(false);
            setHttpError(error.message);
        });
        // Scroll to top when page changes
        window.scrollTo(0, 0);
    }, [currentPage, searchUrl]);

    if (isLoading) {
        return (
            <SpinnerLoading />
        )
    };

    if (httpError) {
        return (
            <div className="container m-5">
                <p>{httpError}</p>
            </div>
        )
    };

    const indexOfLastBook: number = currentPage * booksPerPage;
    const indexOfFirstBook: number = indexOfLastBook - booksPerPage;
    let lastItem = booksPerPage * currentPage <= totalBooksAmount ? booksPerPage * currentPage : totalBooksAmount;
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);


    const searchHandleChange = () => {
        setCurrentPage(1);
        if (search !== "") {
            setSearchUrl(`/search/findByTitleContaining?title=${search}&page=<pageNumber>&size=${booksPerPage}`);
        }
        else {
            setSearchUrl("");
        }
        setCategorySelection("Book Category");

    }
    const catrgoryFeld = (value: string) => {
        setCurrentPage(1);
        value.toLowerCase();
        if (value.toLowerCase() === 'fe' || value.toLowerCase() === 'be' ||
            value.toLowerCase() === 'data' || value.toLowerCase() === 'devops') {
            setCategorySelection(value);
            setSearchUrl(`/search/findByCategory?category=${value}&page=<pageNumber>&size=${booksPerPage}`);

        }
        else {
            setCategorySelection("All");
            setSearchUrl(`/?page=<pageNumber>&size=${booksPerPage}`);

        }
    }
    return (
        <div>
            <div className='container'>
                <div>
                    <div className='row mt-5'>
                        <div className='col-6'>
                            <div className='d-flex'>
                                <input className='form-control me-2' type='search'
                                    placeholder='Search' aria-labelledby='Search' onChange={e => setSearch(e.target.value)} />
                                <button className='btn btn-outline-success' onClick={() => searchHandleChange()}>
                                    Search
                                </button>
                            </div>
                        </div>
                        <div className='col-4'>
                            <div className='dropdown'>
                                <button className='btn btn-secondary dropdown-toggle' type='button'
                                    id='dropdownMenuButton1' data-bs-toggle='dropdown'
                                    aria-expanded='false'>
                                    {categorySelection}
                                </button>
                                <ul className='dropdown-menu' aria-labelledby='dropdownMenuButton1'>
                                    <li onClick={() => catrgoryFeld("All")}>
                                        <a className='dropdown-item' href='#'>
                                            All
                                        </a>
                                    </li>
                                    <li onClick={() => catrgoryFeld("FE")}>
                                        <a className='dropdown-item' href='#'>
                                            Front End
                                        </a>
                                    </li>
                                    <li onClick={() => catrgoryFeld("BE")}>
                                        <a className='dropdown-item' href='#'>
                                            Back End
                                        </a>
                                    </li>
                                    <li onClick={() => catrgoryFeld("Data")}>
                                        <a className='dropdown-item' href='#'>
                                            Data
                                        </a>
                                    </li>
                                    <li onClick={() => catrgoryFeld("DevOps")}>
                                        <a className='dropdown-item' href='#'>
                                            DevOps
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    {totalBooksAmount > 0 ?
                        <>
                            <div className='mt-3'>
                                <h5>Number of results: {totalBooksAmount}</h5>
                            </div>
                            <p>
                                {indexOfFirstBook + 1} to {lastItem} of {totalBooksAmount} items:
                            </p>
                            {books.map(book => (
                                <SearchBook book={book} key={book.getId()} />
                            ))}
                        </>
                        :
                        <div className='m-5'>
                            <h3>
                                Can't find what you are looking for?
                            </h3>
                            <a type='button' className='btn main-color btn-md px-4 me-md-2 fw-bold text-white'
                                href='#'>Library Services</a>
                        </div>
                    }
                    {
                        // Show pagination only if more than 1 page
                        totalPages > 1 &&
                        <Pagination currentPage={currentPage} totalPages={totalPages}
                            paginate={paginate} />
                    }
                </div>
            </div>
        </div>
    )

}
