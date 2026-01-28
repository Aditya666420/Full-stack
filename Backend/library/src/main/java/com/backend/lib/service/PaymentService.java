package com.backend.lib.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.backend.lib.dao.PaymentRepo;
import com.backend.lib.entity.Payment;
import com.backend.lib.requestModel.PaymentInfoRequest;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;


import jakarta.transaction.Transactional;

@Service
@Transactional
public class PaymentService {
	
	private PaymentRepo paymentRepo;
	
	
	@Autowired
	public PaymentService(PaymentRepo paymentRepo,@Value("${stripe.key.secret}")String secretKey) {
		
		this.paymentRepo=paymentRepo;
		Stripe.apiKey=secretKey;
		
	}
	
	public PaymentIntent createPaymentIntent(PaymentInfoRequest paymentInfoRequest) throws StripeException{
		
		List<String> paymentMethods = new ArrayList<String>();
		paymentMethods.add("card");
		
		Map<String,Object> params = new HashMap<>();
		params.put("amount", paymentInfoRequest.getAmount());
		params.put("currency",paymentInfoRequest.getCurrency() );
		params.put("payment_method_types", paymentMethods);
		
		
		return PaymentIntent.create(params);
		
	}
	
	public ResponseEntity<String> stripePayment(String userEmail) throws Exception{
		
		Payment payment= paymentRepo.findByUserEmail(userEmail);
		if(payment==null) {
			throw new Exception("Payment Info is missing");
		}
		payment.setAmount(0.00);
		
		paymentRepo.save(payment);
		
		return new ResponseEntity<>(HttpStatus.OK);
		
	}
	
	

}
