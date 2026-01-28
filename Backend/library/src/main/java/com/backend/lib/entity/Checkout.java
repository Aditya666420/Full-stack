package com.backend.lib.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="checkout")
public class Checkout {
	
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	@Column(name ="id")
	private Long id;
	@Column(name ="user_email")
	private String userEmail;
	@Column(name ="checkout_date")
	private String checkoutDate;
	@Column(name ="return_date")
	private String retrunedDate;
	@Column(name ="book_id")
	private Long bookId;
	public Checkout() {
		super();
		// TODO Auto-generated constructor stub
	}
	public Checkout(String userEmail, String checkoutDate, String retrunedDate, Long bookId) {
		super();
		this.userEmail = userEmail;
		this.checkoutDate = checkoutDate;
		this.retrunedDate = retrunedDate;
		this.bookId = bookId;
	}
	
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	public String getuserEmail() {
		return userEmail;
	}
	public void setuserEmail(String userEmail) {
		this.userEmail = userEmail;
	}
	public String getCheckoutDate() {
		return checkoutDate;
	}
	public void setCheckoutDate(String checkoutDate) {
		this.checkoutDate = checkoutDate;
	}
	public String getRetrunedDate() {
		return retrunedDate;
	}
	public void setRetrunedDate(String retrunedDate) {
		this.retrunedDate = retrunedDate;
	}
	public Long getBookId() {
		return bookId;
	}
	public void setBookId(Long bookId) {
		this.bookId = bookId;
	}
	
}
