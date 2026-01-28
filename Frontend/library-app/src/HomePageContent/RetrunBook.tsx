import React from 'react'
import { BookModel } from '../Model/BookModel';

export const ReturnBook : React.FC<{book:BookModel}> =(props) => {
    return (
        <div className='col-xs-6 col-sm-6 col-md-4 col-lg-3 mb-3'>
            <div className='text-center'>
                {props.book.getImg() ? 
                <img
                    src={props.book.getImg()}
                    width='151'
                    height='233'
                    alt="book"
                />
                 :
                
                <img
                    src={require('../Images/BooksImages/book-luv2code-1000.png')}
                    width='151'
                    height='233'
                    alt="book"
                />
                
            };
            
                
                <h6 className='mt-2'>{props.book.getTitle()}</h6>
                <p>{props.book.getAuthor()}</p>
                <a className='btn main-color text-white' href='#'>Reserve</a>
            </div>
        </div>
    );
}