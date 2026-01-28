package com.backend.lib.service;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.lib.dao.BookRepository;
import com.backend.lib.dao.CheckoutRepository;
import com.backend.lib.dao.HistoryRepository;
import com.backend.lib.dao.PaymentRepo;
import com.backend.lib.entity.Book;
import com.backend.lib.entity.Checkout;
import com.backend.lib.entity.History;
import com.backend.lib.entity.Payment;
import com.backend.lib.responseModel.ShelfCurrentLoansResponse;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;


@Service
@Transactional
public class BookService {

    private BookRepository bookRepository;

    private CheckoutRepository checkoutRepository;

    private HistoryRepository historyRepository;
    
    private PaymentRepo paymentRepo;
    
    @Autowired
    public BookService(BookRepository bookRepository, CheckoutRepository checkoutRepository,
                       HistoryRepository historyRepository,PaymentRepo paymentRepo) {
        this.bookRepository = bookRepository;
        this.checkoutRepository = checkoutRepository;
        this.historyRepository = historyRepository;
        this.paymentRepo=paymentRepo;
    }

    public Book checkoutBook (String userEmail, Long bookId) throws Exception {

        Optional<Book> book = bookRepository.findById(bookId);

        Checkout validateCheckout = checkoutRepository.findByuserEmailAndBookId(userEmail, bookId);

        if (!book.isPresent() || validateCheckout != null || book.get().getCopiesAvailable() <= 0) {
            throw new Exception("Book doesn't exist or already checked out by user");
        }
        
        List<Checkout> currentBooksCheckedout = checkoutRepository.findBooksByUserEmail(userEmail);
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
        boolean bookNeedsReturn = false;
        for(Checkout checkout:  currentBooksCheckedout) {
        	Date d1 = sdf.parse(checkout.getRetrunedDate());
        	Date d2 = sdf.parse(LocalDateTime.now().toString());
        	TimeUnit time =TimeUnit.DAYS;
        	
        	double diffrenceInTime = time.convert(d1.getTime()-d2.getTime(),TimeUnit.MILLISECONDS);
        	
        	if(diffrenceInTime<0) {
        		bookNeedsReturn=true;
        		break;
        	}
        }
        
        Payment userPayment=paymentRepo.findByUserEmail(userEmail);
        if((userPayment!=null && userPayment.getAmount()>0) || (userPayment!=null && bookNeedsReturn)) {
        	
        	throw new Exception("Outstanding fees");
        	
        }
        if(userPayment==null) {
        	Payment payment = new Payment();
        	payment.setAmount(0.00);
        	payment.setuserEmail(userEmail);
        	paymentRepo.save(payment);
        }
        
        book.get().setCopiesAvailable(book.get().getCopiesAvailable() - 1);
        bookRepository.save(book.get());

        Checkout checkout = new Checkout(
                userEmail,
                LocalDate.now().toString(),
                LocalDate.now().plusDays(7).toString(),
                book.get().getId()
        );

        checkoutRepository.save(checkout);

        return book.get();
    }

    public Boolean checkoutBookByUser(String userEmail, Long bookId) {
        Checkout validateCheckout = checkoutRepository.findByuserEmailAndBookId(userEmail, bookId);
        if (validateCheckout != null) {
            return true;
        } else {
            return false;
        }
    }

    public int currentLoansCount(String userEmail) {
        return checkoutRepository.findBooksByUserEmail(userEmail).size();
    }

    public List<ShelfCurrentLoansResponse> currentLoans(String userEmail) throws Exception {

        List<ShelfCurrentLoansResponse> shelfCurrentLoansResponses = new ArrayList<>();

        List<Checkout> checkoutList = checkoutRepository.findBooksByUserEmail(userEmail);
        List<Long> bookIdList = new ArrayList<>();

        for (Checkout i: checkoutList) {
            bookIdList.add(i.getBookId());
        }

        List<Book> books = bookRepository.findBooksByBookIds(bookIdList);

        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");

        for (Book book : books) {
            Optional<Checkout> checkout = checkoutList.stream()
                    .filter(x -> x.getBookId() == book.getId()).findFirst();

            if (checkout.isPresent()) {

                Date d1 = sdf.parse(checkout.get().getRetrunedDate());
                Date d2 = sdf.parse(LocalDate.now().toString());

                TimeUnit time = TimeUnit.DAYS;

                long difference_In_Time = time.convert(d1.getTime() - d2.getTime(),
                        TimeUnit.MILLISECONDS);

                shelfCurrentLoansResponses.add(new ShelfCurrentLoansResponse(book, (int) difference_In_Time));
            }
        }
        return shelfCurrentLoansResponses;
    }

    public void returnBook (String userEmail, Long bookId) throws Exception {

        Optional<Book> book = bookRepository.findById(bookId);

        Checkout validateCheckout = checkoutRepository.findByuserEmailAndBookId(userEmail, bookId);

        if (!book.isPresent() || validateCheckout == null) {
            throw new Exception("Book does not exist or not checked out by user");
        }

        book.get().setCopiesAvailable(book.get().getCopiesAvailable() + 1);

        bookRepository.save(book.get());
        
        SimpleDateFormat sdFormat = new SimpleDateFormat("yyyy-MM-dd");
        
        Date d1 = sdFormat.parse(validateCheckout.getRetrunedDate());
        Date d2 = sdFormat.parse(LocalDate.now().toString());
        
        TimeUnit time = TimeUnit.DAYS;
        
        double differenceInTime = time.convert(d1.getTime()-d2.getTime(),TimeUnit.MILLISECONDS);
        System.out.println(differenceInTime);
        if(differenceInTime<0){
        	Payment payment = paymentRepo.findByUserEmail(userEmail);
        	payment.setAmount(payment.getAmount() + (differenceInTime*-1));
        	paymentRepo.save(payment);
        }
        
        
        
        checkoutRepository.deleteById(validateCheckout.getId());

        History history = new History(
                userEmail,
                validateCheckout.getCheckoutDate(),
                LocalDate.now().toString(),
                book.get().getTitle(),
                book.get().getAuthor(),
                book.get().getDescription(),
                book.get().getImg()
        );

        historyRepository.save(history);
    }

    public void renewLoan(String userEmail, Long bookId) throws Exception {

        Checkout validateCheckout = checkoutRepository.findByuserEmailAndBookId(userEmail, bookId);

        if (validateCheckout == null) {
            throw new Exception("Book does not exist or not checked out by user");
        }

        SimpleDateFormat sdFormat = new SimpleDateFormat("yyyy-MM-dd");

        Date d1 = sdFormat.parse(validateCheckout.getRetrunedDate());
        Date d2 = sdFormat.parse(LocalDate.now().toString());

        if (d1.compareTo(d2) > 0 || d1.compareTo(d2) == 0) {
            validateCheckout.setRetrunedDate(LocalDate.now().plusDays(7).toString());
            checkoutRepository.save(validateCheckout);
        }
    }

}















