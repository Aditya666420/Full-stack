package com.backend.lib.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="payment")
public class Payment {
	
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	@Column(name="id")
	private Long id;
	
	@Column(name="user_email")
	private String userEmail;
	
	@Column(name="amount")
	private double amount;


	public Payment() {
		super();
		// TODO Auto-generated constructor stub
	}


	public Payment(Long id, String userEmail, double amount) {
		super();
		this.id = id;
		this.userEmail = userEmail;
		this.amount = amount;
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


	public double getAmount() {
		return amount;
	}


	public void setAmount(double amount) {
		this.amount = amount;
	}
	
	
	

}
